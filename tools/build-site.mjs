// Stages the files GitHub Pages publishes (P0-04): index.html, styles.css and the JavaScript under src/, nothing else.
// It fails when a page or module refers to a local file outside that set, or by a root-absolute path,
// which would break under https://filipeoliveira94.github.io/plantao/.
// Usage: node tools/build-site.mjs <outDir>   (the Pages workflow uses _site)
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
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

/** Empties `outDir` and copies the published files into it. Returns their list. */
export function buildSite(outDir) {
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
  return files;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const outDir = process.argv[2];
  if (!outDir) { console.error('Usage: node tools/build-site.mjs <outDir>'); process.exit(2); }
  const files = buildSite(outDir);
  console.log(`Staged ${files.length} files in ${outDir}.`);
}
