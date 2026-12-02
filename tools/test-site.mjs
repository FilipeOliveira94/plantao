// The GitHub Pages site (P0-04, P0-08): only the game's files are published, they work under /plantao/,
// the page asks not to be indexed, the README carries no link yet, and the workflow publishes the latest
// release tag at the root and main under /dev/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildSite, listFiles, ROOT, releaseTagAt, baseTagOf } from './build-site.mjs';

const read = (p) => readFileSync(join(ROOT, p), 'utf8');

test('the site holds exactly index.html, styles.css and the JavaScript under src/', () => {
  const out = mkdtempSync(join(tmpdir(), 'plantao-site-'));
  try {
    buildSite(out);
    const files = listFiles(out);
    const extra = files.filter((f) => f !== 'index.html' && f !== 'styles.css' && !/^src\/.+\.js$/.test(f));
    assert.deepEqual(extra, [], 'files outside the game');
    assert.ok(files.includes('index.html') && files.includes('styles.css') && files.includes('src/main.js'));
    assert.deepEqual(files.filter((f) => f.startsWith('src/')), listFiles(join(ROOT, 'src')).map((f) => `src/${f}`), 'every game module is published');
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('no root-absolute path, which would break under /plantao/', () => {
  const sources = ['index.html', 'styles.css', ...listFiles(join(ROOT, 'src')).map((f) => `src/${f}`)];
  const absolute = /(?:\b(?:src|href)\s*=\s*["']\/(?!\/)|url\(\s*["']?\/(?!\/)|\bfrom\s*["']\/|\bimport\s*\(\s*["']\/|\bimport\s*["']\/)/;
  for (const f of sources) {
    read(f).split('\n').forEach((line, i) => assert.doesNotMatch(line, absolute, `${f}:${i + 1}`));
  }
});

test('the page asks search engines not to index it (private release)', () => {
  assert.match(read('index.html'), /<meta name="robots" content="noindex"\s*\/?>/);
});

test('the README has no link to the site until the public release', () => {
  assert.doesNotMatch(read('README.md'), /github\.io\/plantao/i);
});

test('the Pages workflow runs on main and on release tags only', () => {
  const wf = read('.github/workflows/pages.yml');
  const on = wf.match(/^on:\n((?: {2}.*\n|\n)*)/m)?.[1] ?? '';
  assert.match(on, /^ {2}push:\n {4}branches: \[main\]\n {4}tags: \['v\*'\]$/m);
  assert.deepEqual(on.match(/^ {2}[a-z_]+:/gm), ['  push:', '  workflow_dispatch:'], 'triggers');
  assert.doesNotMatch(wf, /pull_request/);
  assert.match(wf, /if: github\.ref == 'refs\/heads\/main' \|\| startsWith\(github\.ref, 'refs\/tags\/v'\)/);
  // the run always checks out main with its tags, whatever ref started it
  assert.match(wf, /actions\/checkout@v\d+\n\s+with:\n\s+ref: main\n\s+fetch-depth: 0\n\s+fetch-tags: true\n/);
  assert.match(wf, /actions\/upload-pages-artifact@v\d+\n\s+id: upload\n\s+with:\n\s+path: _site\n/);
  // P0-12: the Pages API wants a real commit as the build version (a made-up one answered 404), so the deploy is
  // actions/deploy-pages, and a tag run refuses the commit already live, which Pages would not publish again
  assert.match(wf, /- id: deployment\n\s+uses: actions\/deploy-pages@v\d+\n/);
  assert.doesNotMatch(wf, /pages_build_version|github-script/);
  assert.match(wf, /environment:\n\s+name: github-pages/);
});

test('a tag run refuses the commit already live on Pages (P0-12)', () => {
  const wf = read('.github/workflows/pages.yml');
  const pick = wf.slice(wf.indexOf('id: release'), wf.indexOf('- name: Check out the release'));
  assert.match(pick, /if \[\[ "\$REF" == refs\/tags\/\* \]\]; then[\s\S]*sha=\$\(git rev-parse "\$tag\^\{commit\}"\)[\s\S]*\n {10}fi\n/, 'only on a tag run');
  assert.match(pick, /deployments\?environment=github-pages/);
  // each API call is an assignment, so its failure stops the step (bash -e) and the guard fails closed
  assert.match(pick, /\n\s+deployments=\$\(gh api "repos\/\$REPO\/deployments\?environment=github-pages&per_page=20"/);
  assert.match(pick, /\n\s+state=\$\(gh api "repos\/\$REPO\/deployments\/\$\{d%%:\*\}\/statuses\?per_page=1" --jq '\.\[0\]\.state \/\/ ""'\)\n\s+if \[ "\$state" = success \]/, 'the live one is the newest successful deployment');
  assert.match(pick, /if \[ "\$sha" = "\$live" \]; then\n\s+echo "::error::[^\n]*origin\/main\^2[^\n]*"\n\s+exit 1/);
  assert.match(pick, /GH_TOKEN: \$\{\{ github\.token \}\}/);
  const build = wf.slice(wf.indexOf('  build:'), wf.indexOf('  deploy:'));
  assert.match(build, /permissions:\n\s+contents: read\n\s+deployments: read/);
  assert.match(read('README.md'), /git tag -a v0\.2\.0 origin\/main\^2 -m "v0\.2\.0"/, 'the README tags the release PR\'s own commit');
});

test('production is the highest vX.Y.Z tag on main, built and tested from its own tree', () => {
  const wf = read('.github/workflows/pages.yml');
  assert.match(wf, /git tag --merged HEAD --list 'v\*' --sort=-v:refname \| grep -E '\^v\[0-9\]\+\\\.\[0-9\]\+\\\.\[0-9\]\+\$'/, 'release pick');
  assert.match(wf, /git merge-base --is-ancestor "\$tag\^\{commit\}" HEAD/, 'a pushed tag must be on main');
  assert.match(wf, /git worktree add --detach "\$RELEASE" "\$TAG"/);
  assert.match(wf, /node "\$RELEASE\/tools\/build-site\.mjs" _site\n/, 'the root is built by the release tree, with no channel');
  assert.match(wf, /E2E_SITE_DIR: \$\{\{ github\.workspace \}\}\/_site\n\s+E2E_CHANNEL: release\n/);
  assert.match(wf, /node "\$RELEASE\/tools\/e2e\.mjs"/, 'the release is tested by its own E2E');
});

test('dev is main under /dev/, with its channel and commit, tested where it is published', () => {
  const wf = read('.github/workflows/pages.yml');
  assert.match(wf, /node tools\/build-site\.mjs _dev --channel dev --commit "\$\(git rev-parse HEAD\)"/);
  assert.match(wf, /E2E_SITE_DIR: \$\{\{ github\.workspace \}\}\/_dev\n\s+E2E_PATH: dev\/\n\s+E2E_CHANNEL: dev\n/);
  assert.match(wf, /mv _dev _site\/dev/);
  // the release digest is taken before dev joins the artifact
  assert.ok(wf.indexOf('sha256sum') > -1 && wf.indexOf('sha256sum') < wf.indexOf('mv _dev _site/dev'), 'digest before the dev copy');
  assert.match(wf, /echo "\$\{\{ github\.run_id \}\}-\$\{\{ github\.run_attempt \}\}" > _dev\/deploy-run\.txt\n.*\n\s+mv _dev _site\/dev/, 'the run marker joins dev, after the digest');
});

test('the run marker is fixed in the build job and read from its output, never recomputed later', () => {
  const wf = read('.github/workflows/pages.yml');
  // a value baked into the artifact must not be rebuilt from run_attempt in a later job: "Re-run failed jobs"
  // reuses the artifact and bumps run_attempt, so a recomputed value no longer matches what is deployed
  const build = wf.slice(wf.indexOf('\n  build:'), wf.indexOf('\n  deploy:'));
  assert.ok(build.length > 0 && wf.indexOf('\n  build:') < wf.indexOf('\n  deploy:'), 'pages.yml has a build job before deploy');
  assert.equal(wf.split('github.run_attempt').length - 1, 1, 'github.run_attempt appears once in pages.yml');
  assert.match(build, /github\.run_attempt \}\}" > _dev\/deploy-run\.txt/, 'run_attempt is read only where the build job writes the marker');
});

const buildInfo = async (dir) => (await import(`${pathToFileURL(join(dir, 'src/build-info.js'))}?${Math.random()}`)).BUILD;

test('the default build keeps the release build info', async () => {
  const out = mkdtempSync(join(tmpdir(), 'plantao-site-'));
  try {
    buildSite(out, { gitDir: out }); // a folder with no tags: a local build
    assert.equal(readFileSync(join(out, 'src/build-info.js'), 'utf8'), read('src/build-info.js'));
    assert.deepEqual(await buildInfo(out), { channel: 'release', commit: null, version: null, base: null });
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('a dev build records its channel and commit', async () => {
  const out = mkdtempSync(join(tmpdir(), 'plantao-site-'));
  try {
    const commit = '0123456789abcdef0123456789abcdef01234567';
    buildSite(out, { channel: 'dev', commit, gitDir: out });
    assert.deepEqual(await buildInfo(out), { channel: 'dev', commit, version: null, base: null });
    assert.deepEqual(await buildInfo(ROOT), { channel: 'release', commit: null, version: null, base: null }, 'the repository copy is untouched');
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('a bad channel or commit is refused', () => {
  const out = mkdtempSync(join(tmpdir(), 'plantao-site-'));
  try {
    assert.throws(() => buildSite(out, { channel: 'prod' }), /channel/);
    assert.throws(() => buildSite(out, { channel: 'dev' }), /commit/);
    assert.throws(() => buildSite(out, { channel: 'dev', commit: 'main"; alert(1); "' }), /commit/);
    assert.throws(() => buildSite(out, { channel: 'release', commit: 'abcdef0' }), /commit/);
    assert.throws(() => buildSite(out, { version: 'v1.2' }), /vX\.Y\.Z/);
    assert.throws(() => buildSite(out, { version: "v1.0.0'; alert(1); '" }), /vX\.Y\.Z/);
    assert.throws(() => buildSite(out, { channel: 'dev', commit: 'abcdef0', version: 'v1.0.0' }), /dev build takes no version/);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

// P0-10: the version each build records. A throwaway git repository stands in for the release tree and for main.
function gitRepo() {
  const dir = mkdtempSync(join(tmpdir(), 'plantao-git-'));
  const git = (...args) => execFileSync('git', ['-C', dir, ...args], { stdio: 'pipe', encoding: 'utf8' });
  git('init', '-q');
  git('config', 'user.email', 'test@example.com');
  git('config', 'user.name', 'test');
  git('config', 'tag.gpgSign', 'false');
  git('config', 'commit.gpgSign', 'false');
  const commit = (msg) => { writeFileSync(join(dir, 'f'), msg); git('add', 'f'); git('commit', '-q', '-m', msg); };
  return { dir, git, commit };
}

test('a release build records the highest vX.Y.Z tag at the HEAD of its own tree', async () => {
  const repo = gitRepo();
  const out = mkdtempSync(join(tmpdir(), 'plantao-site-'));
  try {
    repo.commit('one');
    assert.equal(releaseTagAt(repo.dir), null, 'no tag yet');
    repo.git('tag', 'v0.9.0');
    repo.git('tag', 'v0.10.0'); // a rollback can put two tags on one commit: the highest wins, by number
    repo.git('tag', 'v0.11'); // not vX.Y.Z: ignored
    repo.git('tag', 'latest');
    buildSite(out, { gitDir: repo.dir });
    assert.deepEqual(await buildInfo(out), { channel: 'release', commit: null, version: 'v0.10.0', base: null });
    // the deploy's smoke check (pages.yml) greps for this exact spelling
    assert.match(readFileSync(join(out, 'src/build-info.js'), 'utf8'), /channel: 'release'/);
    repo.commit('two');
    assert.equal(releaseTagAt(repo.dir), null, 'a tag below HEAD is not this release');
    buildSite(out, { gitDir: repo.dir, version: 'v1.2.3' });
    assert.equal((await buildInfo(out)).version, 'v1.2.3', '--version wins');
  } finally {
    rmSync(out, { recursive: true, force: true });
    rmSync(repo.dir, { recursive: true, force: true });
  }
});

test('a dev build records the highest release merged into HEAD as its base', async () => {
  const repo = gitRepo();
  const out = mkdtempSync(join(tmpdir(), 'plantao-site-'));
  try {
    repo.commit('one');
    assert.equal(baseTagOf(repo.dir), null);
    repo.git('tag', 'v0.2.0');
    repo.commit('two');
    repo.git('tag', 'v0.1.9'); // a lower tag on a newer commit does not win
    repo.commit('three');
    const commit = repo.git('rev-parse', 'HEAD').trim();
    buildSite(out, { channel: 'dev', commit, gitDir: repo.dir });
    assert.deepEqual(await buildInfo(out), { channel: 'dev', commit, version: null, base: 'v0.2.0' });
    // the deploy's smoke check (pages.yml) greps for "commit":"<sha>"
    assert.ok(readFileSync(join(out, 'src/build-info.js'), 'utf8').includes(`"commit":"${commit}"`));
  } finally {
    rmSync(out, { recursive: true, force: true });
    rmSync(repo.dir, { recursive: true, force: true });
  }
});

test('the deploy smoke check still matches what each build writes', async () => {
  const wf = read('.github/workflows/pages.yml');
  // the check expects the marker the build wrote, so re-running only the deploy job still matches it
  assert.match(wf, /DEPLOY_RUN: \$\{\{ needs\.build\.outputs\.deploy_run \}\}\n/);
  assert.match(wf, /echo "deploy_run=\$\(cat _dev\/deploy-run\.txt\)" >> "\$GITHUB_OUTPUT"/);
  assert.match(wf, /run: node tools\/smoke-pages\.mjs\n/);
  assert.ok(wf.indexOf('run: node tools/smoke-pages.mjs') > wf.indexOf('- id: deployment'), 'the check runs after the deploy');
  // the strings tools/smoke-pages.mjs looks for are the ones tools/build-site.mjs writes
  const smoke = read('tools/smoke-pages.mjs');
  assert.ok(smoke.includes(`"channel: 'release'"`) && smoke.includes("`version: '${tag}'`"), 'release check');
  assert.ok(smoke.includes('`"commit":"${devCommit}"`') && smoke.includes('`"base":"${tag}"`'), 'dev check');
  assert.match(wf, /grep -q "version: '\$TAG'" _site\/src\/build-info\.js/, 'the build tells the check whether the release records its version');
});

// P2-24: iOS Safari paints a <button> with no color of its own in the system blue, and turns numbers that look
// like phone numbers, dates or addresses into blue links. Buttons inherit the text color, and detection is off.
test('iOS keeps the design colors: buttons inherit color and format detection is off', () => {
  const css = read('styles.css');
  const rule = css.match(/^button\s*\{([^}]*)\}/m);
  assert.ok(rule, 'styles.css has a bare button rule');
  assert.match(rule[1], /(^|;)\s*color:\s*inherit\s*(;|$)/, 'button sets color: inherit');
  const meta = read('index.html').match(/<meta\s+name="format-detection"\s+content="([^"]*)"/);
  assert.ok(meta, 'index.html carries the format-detection meta');
  for (const kind of ['telephone', 'date', 'address', 'email']) assert.match(meta[1], new RegExp(`\\b${kind}=no\\b`), `${kind}=no`);
});
