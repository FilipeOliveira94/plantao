// The changelog (P0-10): ordered newest first, every entry complete, CHANGELOG.md generated from it,
// and never behind package.json, so a release cannot be tagged without its entry.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CHANGELOG, CHANGELOG_GROUPS } from '../src/data/changelog.js';
import { changelogMarkdown, OUT } from './build-changelog.mjs';
import { compareVersions, VERSION } from './build-site.mjs';
import { dateLabel, hasNews, latestVersion, shownVersion, devBadgeText } from '../src/game/changelog.js';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const GROUPS = CHANGELOG_GROUPS.map((g) => g.key);

test('every entry has a vX.Y.Z version, a real date and at least one note', () => {
  assert.ok(CHANGELOG.length > 0);
  for (const e of CHANGELOG) {
    assert.match(e.version, VERSION, `${e.version}: version`);
    assert.match(e.date, ISO_DATE, `${e.version}: date`);
    assert.equal(new Date(`${e.date}T00:00:00Z`).toISOString().slice(0, 10), e.date, `${e.version}: not a calendar date`);
    assert.deepEqual(Object.keys(e.notes).sort(), [...GROUPS].sort(), `${e.version}: note groups`);
    for (const g of GROUPS) {
      assert.ok(Array.isArray(e.notes[g]), `${e.version}: ${g} is a list`);
      for (const n of e.notes[g]) assert.ok(typeof n === 'string' && n.trim() === n && n.length > 0, `${e.version}: empty or padded note in ${g}`);
    }
    assert.ok(GROUPS.some((g) => e.notes[g].length), `${e.version}: no notes`);
  }
});

test('entries are newest first: versions strictly descending, dates never newer than the entry above', () => {
  for (let i = 1; i < CHANGELOG.length; i++) {
    const [newer, older] = [CHANGELOG[i - 1], CHANGELOG[i]];
    assert.ok(compareVersions(newer.version, older.version) > 0, `${newer.version} must come before ${older.version}`);
    assert.ok(older.date <= newer.date, `${older.version} is dated after ${newer.version}`);
  }
});

test('the newest entry is not behind package.json (add the entry before bumping and tagging)', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.ok(compareVersions(CHANGELOG[0].version, `v${pkg.version}`) >= 0, `changelog ${CHANGELOG[0].version} < package.json ${pkg.version}`);
});

test('CHANGELOG.md is up to date (npm run changelog)', () => {
  assert.equal(readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n'), changelogMarkdown());
});

test('the Markdown lists every entry with its non-empty groups only', () => {
  const md = changelogMarkdown([
    { version: 'v9.0.1', date: '2030-01-02', notes: { novidades: [], correcoes: ['Um conserto.'], casos: [] } },
  ]);
  assert.match(md, /^## v9\.0\.1 \(2030-01-02\)\n\n### Correções\n\n- Um conserto\.$/m);
  assert.doesNotMatch(md, /### Novidades|### Casos/);
});

test('the game shows the build version, or the newest entry locally, and marks news once', () => {
  assert.equal(shownVersion({ version: 'v0.9.0' }), 'v0.9.0');
  assert.equal(shownVersion({ version: null }), latestVersion());
  assert.equal(hasNews(null), true, 'a save from before the field');
  assert.equal(hasNews('v0.0.1'), CHANGELOG[0].version !== 'v0.0.1');
  assert.equal(hasNews(latestVersion()), false);
  assert.equal(devBadgeText({ commit: '0123456789abcdef', base: 'v0.2.0' }), 'dev · 0123456, depois da v0.2.0');
  assert.equal(devBadgeText({ commit: '0123456789abcdef', base: null }), 'dev · 0123456');
  assert.equal(dateLabel('2026-11-29'), '29/11/2026');
});
