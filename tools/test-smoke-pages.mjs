// The post-deploy smoke check (P0-12): it passes only when the live site is the deploy this run made, with the
// release tag in production and as dev's base, and it reads past the Pages cache.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { smokeCheck } from './smoke-pages.mjs';

const TAG = 'v0.3.0';
const COMMIT = 'a'.repeat(40);
const RUN = '123-1';
const PAGE = '<!doctype html><meta name="robots" content="noindex"><script type="module" src="src/main.js"></script>';
const releaseInfo = (v) => `export const BUILD = { channel: 'release', commit: null, version: ${v ? `'${v}'` : 'null'}, base: null };\n`;
const devInfo = (commit, base) => `export const BUILD = ${JSON.stringify({ channel: 'dev', commit, version: null, base })};\n`;

/** A live site as Pages would serve it under /plantao/. `files` maps a path to its body, or to a function of the
 *  request count for that path (to change what a later try sees). Every request is recorded. */
async function serve(overrides = {}) {
  const files = {
    '/plantao/': PAGE,
    '/plantao/src/main.js': '',
    '/plantao/styles.css': '',
    '/plantao/src/build-info.js': releaseInfo(TAG),
    '/plantao/dev/': PAGE,
    '/plantao/dev/src/main.js': '',
    '/plantao/dev/styles.css': '',
    '/plantao/dev/src/build-info.js': devInfo(COMMIT, TAG),
    '/plantao/dev/deploy-run.txt': `${RUN}\n`,
    ...overrides,
  };
  const requests = [];
  const counts = {};
  const server = createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    requests.push({ path: url.pathname, query: url.searchParams, cacheControl: req.headers['cache-control'] });
    counts[url.pathname] = (counts[url.pathname] ?? 0) + 1;
    let body = files[url.pathname];
    if (typeof body === 'function') body = body(counts[url.pathname]);
    if (body == null) { res.writeHead(404); res.end(); return; }
    res.writeHead(200); res.end(body);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/plantao/`;
  return { url, requests, close: () => new Promise((r) => server.close(r)) };
}

async function check(overrides, opts = {}) {
  const site = await serve(overrides);
  try {
    const result = await smokeCheck({ url: site.url, run: RUN, devCommit: COMMIT, tag: TAG, tries: 3, delayMs: 0, log: () => {}, ...opts });
    return { ...result, requests: site.requests };
  } finally {
    await site.close();
  }
}

test('a fresh deploy passes', async () => {
  const r = await check({});
  assert.deepEqual(r.problems, []);
  assert.equal(r.ok, true);
});

test('a stale deploy (the dev marker names another run) fails and names the marker', async () => {
  const r = await check({ '/plantao/dev/deploy-run.txt': '99-1\n' });
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((p) => p.includes('deploy-run.txt')), r.problems.join('; '));
});

test('a missing dev marker fails (the files from before P0-12 are still live)', async () => {
  const r = await check({ '/plantao/dev/deploy-run.txt': null });
  assert.equal(r.ok, false);
});

test('production on the old release fails', async () => {
  const r = await check({ '/plantao/src/build-info.js': releaseInfo('v0.2.1') });
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((p) => p.includes(`version '${TAG}'`)), r.problems.join('; '));
});

test('dev built on the old release fails', async () => {
  const r = await check({ '/plantao/dev/src/build-info.js': devInfo(COMMIT, 'v0.2.1') });
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((p) => p.includes(`base ${TAG}`)), r.problems.join('; '));
});

test('dev on another commit fails', async () => {
  const r = await check({ '/plantao/dev/src/build-info.js': devInfo('b'.repeat(40), TAG) });
  assert.equal(r.ok, false);
});

test('a page without noindex, or a missing stylesheet, fails', async () => {
  assert.equal((await check({ '/plantao/': '<!doctype html><script src="src/main.js"></script>' })).ok, false);
  assert.equal((await check({ '/plantao/dev/styles.css': null })).ok, false);
});

test('a production build from before P0-10 (no version) passes when told so, and fails otherwise', async () => {
  const old = { '/plantao/src/build-info.js': releaseInfo(null) };
  assert.equal((await check(old, { checkVersion: false })).ok, true);
  assert.equal((await check(old)).ok, false);
});

test('every request reads past the cache, and a deploy that shows up late passes on a retry', async () => {
  const r = await check({ '/plantao/dev/deploy-run.txt': (n) => (n === 1 ? '99-1\n' : `${RUN}\n`) });
  assert.equal(r.ok, true, r.problems.join('; '));
  const markers = r.requests.filter((q) => q.path === '/plantao/dev/deploy-run.txt');
  assert.equal(markers.length, 2, 'the first try saw the old marker, the second the new one');
  assert.ok(r.requests.every((q) => q.query.has('smoke') && q.cacheControl === 'no-cache'), 'cache-busting query and no-cache header');
  assert.notEqual(markers[0].query.get('smoke'), markers[1].query.get('smoke'), 'each try has its own query');
});
