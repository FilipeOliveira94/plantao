// The GitHub Pages site (P0-04, P0-08): only the game's files are published, they work under /plantao/,
// the page asks not to be indexed, the README carries no link yet, and the workflow publishes the latest
// release tag at the root and main under /dev/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildSite, listFiles, ROOT } from './build-site.mjs';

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
  assert.match(wf, /actions\/upload-pages-artifact@v\d+\n\s+with:\n\s+path: _site\n/);
  assert.match(wf, /actions\/deploy-pages@v\d+/);
  assert.match(wf, /environment:\n\s+name: github-pages/);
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
  assert.match(wf, /\$\{PAGE_URL%\/\}\/dev\//, 'the smoke check opens /dev/');
});

const buildInfo = async (dir) => (await import(`${pathToFileURL(join(dir, 'src/build-info.js'))}?${Math.random()}`)).BUILD;

test('the default build keeps the release build info', async () => {
  const out = mkdtempSync(join(tmpdir(), 'plantao-site-'));
  try {
    buildSite(out);
    assert.equal(readFileSync(join(out, 'src/build-info.js'), 'utf8'), read('src/build-info.js'));
    assert.deepEqual(await buildInfo(out), { channel: 'release', commit: null });
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('a dev build records its channel and commit', async () => {
  const out = mkdtempSync(join(tmpdir(), 'plantao-site-'));
  try {
    const commit = '0123456789abcdef0123456789abcdef01234567';
    buildSite(out, { channel: 'dev', commit });
    assert.deepEqual(await buildInfo(out), { channel: 'dev', commit });
    assert.deepEqual(await buildInfo(ROOT), { channel: 'release', commit: null }, 'the repository copy is untouched');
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
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
