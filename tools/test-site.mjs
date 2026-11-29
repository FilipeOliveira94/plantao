// The GitHub Pages site (P0-04): only the game's files are published, they work under /plantao/,
// the page asks not to be indexed, the README carries no link yet, and the workflow deploys only from main.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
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

test('the Pages workflow deploys only from main and uploads only the staged site', () => {
  const wf = read('.github/workflows/pages.yml');
  const on = wf.match(/^on:\n((?: {2}.*\n|\n)*)/m)?.[1] ?? '';
  assert.match(on, /^ {2}push:\n {4}branches: \[main\]$/m);
  assert.deepEqual(on.match(/^ {2}[a-z_]+:/gm), ['  push:', '  workflow_dispatch:'], 'triggers');
  assert.doesNotMatch(wf, /pull_request/);
  assert.match(wf, /if: github\.ref == 'refs\/heads\/main'/);
  assert.match(wf, /node tools\/build-site\.mjs _site/);
  assert.match(wf, /actions\/upload-pages-artifact@v\d+\n\s+with:\n\s+path: _site\n/);
  assert.match(wf, /actions\/deploy-pages@v\d+/);
  assert.match(wf, /environment:\n\s+name: github-pages/);
});
