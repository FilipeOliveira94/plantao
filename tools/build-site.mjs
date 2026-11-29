// Stages the files GitHub Pages publishes (P0-04): index.html, styles.css and the JavaScript under src/, nothing else.
// It fails when a page or module refers to a local file outside that set, or by a root-absolute path,
// which would break under https://filipeoliveira94.github.io/plantao/.
// A dev build (P0-08) records its channel and commit in src/build-info.js, for the badge and its own save key.
// The version (P0-10): a release build records the highest vX.Y.Z tag at the HEAD of the tree it runs from (the Pages
// workflow runs the tag's own copy of this file inside the tag's worktree), or --version; a dev build records the
// highest vX.Y.Z tag merged into HEAD as its base. With no tag, the release keeps the repository's file.
// Usage: node tools/build-site.mjs <outDir> [--channel dev --commit <sha>] [--version vX.Y.Z]
//   (the Pages workflow uses _site and _dev)
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** Files under `dir`, relative to it with "/" separators, sorted. */
export function listFiles(dir, prefix = '') {
  return readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? listFiles(join(dir, e.name), `${prefix}${e.name}/`) : [`${prefix}${e.name}`]))
    .sort();
}

/** The published set: the page, its stylesheet and every module of the game. */
function siteFiles() {
  const src = listFiles(join(ROOT, 'src'));
  const other = src.filter((f) => !f.endsWith('.js'));
  if (other.length) throw new Error(`src/ holds files that are not JavaScript: ${other.join(', ')}`);
  return ['index.html', 'styles.css', ...src.map((f) => `src/${f}`)];
}

/** Local references in a file: attributes in HTML, url() in CSS, static and dynamic imports in JS. */
function references(file, text) {
  const patterns = file.endsWith('.html') ? [/\b(?:src|href)\s*=\s*["']([^"']+)["']/g]
    : file.endsWith('.css') ? [/url\(\s*["']?([^"')]+)["']?\s*\)/g]
      : [/\bfrom\s*["']([^"']+)["']/g, /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g, /^\s*import\s*["']([^"']+)["']/gm];
  return patterns.flatMap((re) => [...text.matchAll(re)].map((m) => m[1]))
    .filter((ref) => !/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(ref)); // keep local paths; skip https:, data:, mailto:, anchors
}

/** Checks that every local reference resolves inside the published set. */
function checkReferences(files) {
  const published = new Set(files);
  const problems = [];
  for (const file of files) {
    for (const ref of references(file, readFileSync(join(ROOT, file), 'utf8'))) {
      if (ref.startsWith('/')) { problems.push(`${file}: root-absolute path "${ref}"`); continue; }
      const target = posix.normalize(posix.join(posix.dirname(file), ref.split(/[?#]/)[0]));
      if (!published.has(target)) problems.push(`${file}: "${ref}" is not in the published files`);
    }
  }
  if (problems.length) throw new Error(`The site would be broken:\n${problems.join('\n')}`);
}

export const VERSION = /^v\d+\.\d+\.\d+$/;

/** Compares two vX.Y.Z versions: negative when `a` is lower. */
export function compareVersions(a, b) {
  const pa = a.slice(1).split('.').map(Number);
  const pb = b.slice(1).split('.').map(Number);
  return pa[0] - pb[0] || pa[1] - pb[1] || pa[2] - pb[2];
}

/** The highest vX.Y.Z tag of `git tag <args>` in `dir`, or null (no tags, or not a git checkout). */
function highestTag(dir, args) {
  let out = '';
  try { out = execFileSync('git', ['-C', dir, 'tag', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; }
  return out.split('\n').map((t) => t.trim()).filter((t) => VERSION.test(t)).sort(compareVersions).at(-1) ?? null;
}
/** The release a tree is: the highest vX.Y.Z tag at its HEAD. */
export const releaseTagAt = (dir) => highestTag(dir, ['--points-at', 'HEAD']);
/** The release a dev build builds on: the highest vX.Y.Z tag merged into HEAD. */
export const baseTagOf = (dir) => highestTag(dir, ['--merged', 'HEAD']);

/** The build info a channel writes, or null for a release with no version, which keeps the repository's file.
 *  `version` undefined means "find it in `gitDir`". The release file keeps the `channel: 'release'` spelling that
 *  the deploy's smoke check looks for; the dev file keeps the JSON spelling its `"commit":"<sha>"` check needs. */
function buildInfo(channel, commit, version, gitDir) {
  if (channel !== 'release' && channel !== 'dev') throw new Error(`unknown channel "${channel}": use release or dev`);
  if (version != null && !VERSION.test(version)) throw new Error(`a version is vX.Y.Z, got "${version}"`);
  if (channel === 'release') {
    if (commit != null) throw new Error('a release build takes no commit: the tag names it');
    const v = version === undefined ? releaseTagAt(gitDir) : version;
    if (!v) return null;
    return `// Generated by tools/build-site.mjs for the release build of ${v} (P0-10).\nexport const BUILD = { channel: 'release', commit: null, version: '${v}', base: null };\n`;
  }
  if (version != null) throw new Error('a dev build takes no version: it records the release it builds on');
  if (!/^[0-9a-f]{7,40}$/.test(commit ?? '')) throw new Error(`a dev build needs its commit (7 to 40 hex digits), got "${commit}"`);
  const base = baseTagOf(gitDir);
  return `// Generated by tools/build-site.mjs for the dev build of main (P0-08, P0-10).\nexport const BUILD = ${JSON.stringify({ channel, commit, version: null, base })};\n`;
}

/** Empties `outDir` and copies the published files into it. Returns their list. */
export function buildSite(outDir, { channel = 'release', commit = null, version, gitDir = ROOT } = {}) {
  const info = buildInfo(channel, commit, version, gitDir);
  const out = resolve(outDir);
  // the folder is wiped first: never the repository, a folder that holds it, or one of its own folders
  const holdsRepo = !relative(out, ROOT).startsWith('..');
  const inRepo = relative(ROOT, out);
  if (holdsRepo || (!inRepo.startsWith('..') && !/^_[^/\\]+$/.test(inRepo))) {
    throw new Error(`refusing to build into ${out}: use a folder outside the repository or a top-level "_name" one`);
  }
  const files = siteFiles();
  checkReferences(files);
  if (existsSync(out)) rmSync(out, { recursive: true });
  for (const f of files) {
    mkdirSync(dirname(join(out, f)), { recursive: true });
    cpSync(join(ROOT, f), join(out, f));
  }
  if (info) writeFileSync(join(out, 'src/build-info.js'), info);
  return files;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let [outDir, ...rest] = process.argv.slice(2);
  const opts = {};
  for (let i = 0; i < rest.length; i += 2) {
    if (rest[i] === '--channel') opts.channel = rest[i + 1];
    else if (rest[i] === '--commit') opts.commit = rest[i + 1];
    else if (rest[i] === '--version') opts.version = rest[i + 1];
    else { outDir = undefined; break; }
  }
  if (!outDir || outDir.startsWith('--')) { console.error('Usage: node tools/build-site.mjs <outDir> [--channel dev --commit <sha>] [--version vX.Y.Z]'); process.exit(2); }
  const files = buildSite(outDir, opts);
  const build = readFileSync(join(outDir, 'src/build-info.js'), 'utf8').match(/^export const BUILD = .*$/m)?.[0];
  console.log(`Staged ${files.length} files in ${outDir}: ${build}`);
}
