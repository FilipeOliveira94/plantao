// Unit tests for the versioned save (src/game/progress.js): migration, lenient load, strict import.
// Usage: node --test tools/test-save.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fromStored, exportSave, encodeCode, parseImport, saveKey, SAVE_VERSION, MAX_IMPORT_BYTES } from '../src/game/progress.js';
import { Shift } from '../src/game/shift.js';
import { snapshotShift } from '../src/game/shift-save.js';
import { UNITS } from '../src/data/catalog.js';
import { CASES } from '../src/data/cases/index.js';
import { latestVersion } from '../src/game/changelog.js';

const V1 = {
  xp: 1234, shifts: 7, cases: { 'im-dengue-warning-signs': 3, 'im-stemi': 2 }, badges: ['first_shift', 'sherlock'],
  states: ['PE', 'PA'], counters: { cleanStreak: 4 }, settings: { muted: true, musicVolume: 0.25 }, doctorName: 'Dra. Conceição',
};
const exported = (over = {}) => JSON.stringify({ ...JSON.parse(exportSave(fromStored(JSON.stringify(V1)))), ...over });

test('a v1 save (no version) migrates and keeps every field', () => {
  const s = fromStored(JSON.stringify(V1));
  assert.equal(s.version, SAVE_VERSION);
  // v3 (P2-04): someone who already played a shift is not offered the guided first shift;
  // v4 (P3-12): 1234 XP was Residente R2 (level 3) on the old ladder, so the career notice is due
  assert.deepEqual({ ...s, version: undefined }, { ...V1, counters: { cleanStreak: 4, shiftsByType: {} }, tutorial: 'done', careerNotice: 3, activeShift: null, seenChangelog: null, history: [], ratings: {}, goals: { day: null, week: null }, daily: { day: null, streak: { count: 0, best: 0, last: null } }, version: undefined });
});

test('v3 → v4 keeps the XP and records the old level for the career notice (P3-12)', () => {
  const at = (xp) => fromStored(JSON.stringify({ ...V1, version: 3, xp }));
  assert.equal(at(1234).xp, 1234);
  assert.equal(at(1234).careerNotice, 3);
  assert.equal(at(299).careerNotice, 1);
  assert.equal(at(9000).careerNotice, 8);
  assert.equal(at(50000).careerNotice, 8);
  // nothing to tell on a fresh career or an XP the save cannot vouch for
  assert.equal(at(0).careerNotice, null);
  assert.equal(at(-5).careerNotice, null);
  assert.equal(fromStored(null).careerNotice, null);
  // a v4 save is not migrated again
  assert.equal(fromStored(JSON.stringify({ ...V1, version: 4, careerNotice: null })).careerNotice, null);
});

test('the career notice round-trips; a bad one falls back on load and is rejected on import', () => {
  const s = fromStored(JSON.stringify({ ...V1, version: 4, careerNotice: 5 }));
  assert.equal(s.careerNotice, 5);
  assert.equal(parseImport(exportSave(s)).state.careerNotice, 5);
  for (const bad of [0, 9, 2.5, '3', {}]) {
    assert.equal(fromStored(JSON.stringify({ ...V1, version: 4, careerNotice: bad })).careerNotice, null);
    assert.equal(parseImport(exported({ careerNotice: bad })).ok, false);
  }
});

test('v2 → v3 adds the tutorial state: done after a shift, null on a fresh career', () => {
  assert.equal(fromStored(JSON.stringify({ ...V1, version: 2 })).tutorial, 'done');
  assert.equal(fromStored(JSON.stringify({ ...V1, version: 2, shifts: 0 })).tutorial, null);
  assert.equal(fromStored(JSON.stringify({ xp: 50 })).tutorial, null);
  assert.equal(fromStored(null).tutorial, null);
});

test('the tutorial state round-trips and a bad one falls back on load', () => {
  for (const t of ['done', 'skipped', null]) {
    const s = fromStored(JSON.stringify({ ...V1, version: 3, tutorial: t }));
    assert.equal(s.tutorial, t);
    const r = parseImport(exportSave(s));
    assert.ok(r.ok);
    assert.equal(r.state.tutorial, t);
  }
  assert.equal(fromStored(JSON.stringify({ ...V1, version: 3, tutorial: 'maybe' })).tutorial, null);
});

test('an empty or broken stored save gives a fresh one', () => {
  for (const t of [null, '', '{', '[]', '"x"', 'null']) assert.equal(fromStored(t).xp, 0);
});

test('loading is lenient: one bad field falls back, the rest is kept', () => {
  const s = fromStored(JSON.stringify({ ...V1, xp: -5, settings: { muted: 'yes' }, badges: ['sherlock', 'nope', 'sherlock'], cases: { 'im-stemi': 9, 'gone-case': 2, 'im-dengue-warning-signs': 1 } }));
  assert.equal(s.xp, 0);
  assert.equal(s.shifts, 7);
  assert.equal(s.settings.muted, false);
  assert.deepEqual(s.badges, ['sherlock']);
  assert.deepEqual(s.cases, { 'im-dengue-warning-signs': 1 });
});

test('loading keeps the valid elements of a list with one bad element', () => {
  const s = fromStored(JSON.stringify({ ...V1, badges: ['sherlock', 7], states: ['PE', 'xx', 'ZZ'] }));
  assert.deepEqual(s.badges, ['sherlock']);
  assert.deepEqual(s.states, ['PE']);
});

test('a stored save from a newer version keeps the fields it can read', () => {
  assert.equal(fromStored(JSON.stringify({ ...V1, version: SAVE_VERSION + 1 })).xp, 1234);
});

test('export then import as a file round-trips', () => {
  const r = parseImport(exported());
  assert.ok(r.ok);
  assert.equal(r.state.xp, 1234);
  assert.equal(r.state.doctorName, 'Dra. Conceição');
});

test('export then import as a code round-trips, accents included, whitespace ignored', () => {
  const code = encodeCode(exported());
  const r = parseImport(`  ${code.slice(0, 20)}\n${code.slice(20)}  `);
  assert.ok(r.ok, r.error);
  assert.equal(r.state.doctorName, 'Dra. Conceição');
});

test('import of a v1-shaped export migrates', () => {
  const r = parseImport(JSON.stringify({ app: 'plantao', ...V1 }));
  assert.ok(r.ok);
  assert.equal(r.state.version, SAVE_VERSION);
});

test('import drops unknown keys, badges and cases without rejecting', () => {
  const r = parseImport(exported({ evil: 1, badges: ['sherlock', 'future_badge'], cases: { 'im-stemi': 3, 'future-case': 1 } }));
  assert.ok(r.ok);
  assert.equal(r.state.evil, undefined);
  assert.deepEqual(r.state.badges, ['sherlock']);
  assert.deepEqual(r.state.cases, { 'im-stemi': 3 });
});

const rejects = {
  empty: '',
  'not a string': null,
  oversize: `{"app":"plantao","doctorName":"${'a'.repeat(MAX_IMPORT_BYTES)}"}`,
  'not JSON': '{app: plantao}',
  'bad code': '!!!not-base64!!!',
  'code that is not JSON': encodeCode('hello'),
  array: '[1,2]',
  'wrong app': exported({ app: 'other' }),
  'no app': JSON.stringify(V1),
  'future version': exported({ version: SAVE_VERSION + 1 }),
  'tutorial with an unknown state': exported({ tutorial: 'maybe' }),
  'tutorial as boolean': exported({ tutorial: true }),
  'version 0': exported({ version: 0 }),
  'version as string': exported({ version: '2' }),
  'negative xp': exported({ xp: -1 }),
  'fractional xp': exported({ xp: 1.5 }),
  'huge xp': exported({ xp: 1e12 }),
  'xp as string': exported({ xp: '100' }),
  'cases as array': exported({ cases: [] }),
  'stars out of range': exported({ cases: { 'im-stemi': 4 } }),
  'bad case key': exported({ cases: { 'IM STEMI': 1 } }),
  'badges as string': exported({ badges: 'sherlock' }),
  'bad UF': exported({ states: ['São Paulo'] }),
  'badge not a string': exported({ badges: ['sherlock', 1] }),
  'muted as string': exported({ settings: { muted: 'no' } }),
  'music volume out of range': exported({ settings: { muted: false, musicVolume: 2 } }),
  'reduced motion as string': exported({ settings: { muted: false, reducedMotion: 'yes' } }),
  'tests expanded as string': exported({ settings: { muted: false, testsExpanded: 'yes' } }),
  'long name': exported({ doctorName: 'x'.repeat(41) }),
  'name as object': exported({ doctorName: { a: 1 } }),
};
for (const [name, input] of Object.entries(rejects)) {
  test(`import rejects: ${name}`, () => {
    const r = parseImport(input);
    assert.equal(r.ok, false);
    assert.match(r.error, /\S/);
  });
}

test('the reduced-motion setting (P2-11) round-trips, and an older save without it reads as off', () => {
  const on = fromStored(JSON.stringify({ ...V1, version: 3, settings: { muted: false, reducedMotion: true } }));
  assert.equal(on.settings.reducedMotion, true);
  assert.equal(parseImport(exportSave(on)).state.settings.reducedMotion, true);
  assert.equal(fromStored(JSON.stringify({ ...V1, version: 3 })).settings.reducedMotion ?? false, false);
});

test('import drops well-formed states that have no unit', () => {
  const r = parseImport(exported({ states: ['PE', 'AA', 'BB'] }));
  assert.ok(r.ok);
  assert.deepEqual(r.state.states, ['PE']);
});

test('future version message asks to update the game', () => {
  assert.match(parseImport(exported({ version: SAVE_VERSION + 1 })).error, /versão mais nova/);
});

test('a __proto__ key cannot pollute prototypes', () => {
  const text = exported().replace('"cases":{', '"cases":{"__proto__":{"polluted":1},').replace('{"app"', '{"__proto__":{"polluted":1},"app"');
  const r = parseImport(text);
  assert.equal(r.ok, false); // "__proto__" is not a valid case id
  assert.equal({}.polluted, undefined);
  const lenient = fromStored(text.replace('"cases":{"__proto__":{"polluted":1},', '"cases":{'));
  assert.equal(Object.getPrototypeOf(lenient), Object.prototype);
  assert.equal(lenient.polluted, undefined);
});

test('the release keeps the historical save key; dev, on the same origin, uses its own (P0-08)', () => {
  assert.equal(saveKey('release'), 'plantao.save.v1');
  assert.notEqual(saveKey('dev'), saveKey('release'));
  assert.match(saveKey('dev'), /^plantao\./);
});

test('the "Expandir tudo" setting (P2-14) round-trips, and an older save without it reads as collapsed', () => {
  const on = fromStored(JSON.stringify({ ...V1, version: 3, settings: { muted: false, testsExpanded: true } }));
  assert.equal(on.settings.testsExpanded, true);
  assert.equal(parseImport(exportSave(on)).state.settings.testsExpanded, true);
  assert.equal(fromStored(JSON.stringify({ ...V1, version: 3 })).settings.testsExpanded ?? false, false);
});

test('a v3 save keeps its XP, badges and stars on load (P1-15 changes scoring, not saved progress)', () => {
  const v3 = { ...V1, version: 3, tutorial: 'done', badges: ['first_shift', 'primum_non_nocere', 'perfect_shift'] };
  const s = fromStored(JSON.stringify(v3));
  assert.equal(s.xp, V1.xp);
  assert.deepEqual(s.badges, v3.badges);
  assert.deepEqual(s.cases, V1.cases);
});

// a shift in progress (P3-14), as main.js stores it
const snapshot = () => {
  const sh = new Shift({ unit: UNITS.find((u) => u.type === 'upa'), specialty: 'internal-medicine', seed: 5 });
  sh.call(sh.queue()[0]);
  sh.current.ask(sh.current.availableQuestions[0].id);
  sh.spend(2);
  return JSON.parse(JSON.stringify(snapshotShift(sh)));
};

test('v4 → v5 adds an empty shift in progress and keeps the rest', () => {
  const s = fromStored(JSON.stringify({ ...V1, version: 4, tutorial: 'done', careerNotice: 2 }));
  assert.equal(s.version, SAVE_VERSION);
  assert.equal(s.careerNotice, 2);
  assert.equal(s.activeShift, null);
  assert.equal(s.xp, 1234);
  assert.equal(fromStored(null).activeShift, null);
});

test('a stored shift in progress round-trips', () => {
  const snap = snapshot();
  const s = fromStored(JSON.stringify({ ...V1, version: 5, activeShift: snap }));
  assert.deepEqual(s.activeShift, snap);
});

test('a broken shift in progress is dropped and the progress stays', () => {
  for (const bad of [{ ...snapshot(), unit: 'nowhere' }, { ...snapshot(), format: 99 }, 'x', 7, []]) {
    const s = fromStored(JSON.stringify({ ...V1, version: 5, tutorial: 'done', activeShift: bad }));
    assert.equal(s.activeShift, null);
    assert.equal(s.xp, 1234);
    assert.deepEqual(s.cases, V1.cases);
  }
});

test('export leaves out the shift in progress and import ignores one', () => {
  const state = fromStored(JSON.stringify({ ...V1, version: 5, activeShift: snapshot() }));
  assert.ok(state.activeShift);
  const out = exportSave(state);
  assert.equal(Object.hasOwn(JSON.parse(out), 'activeShift'), false);
  const crafted = JSON.stringify({ ...JSON.parse(out), activeShift: snapshot() });
  const r = parseImport(crafted);
  assert.ok(r.ok);
  assert.equal(r.state.activeShift, null);
});

test('the "Novidades" mark (P0-10): a new player starts up to date, an older save sees it once, the field round-trips', () => {
  assert.equal(fromStored('').seenChangelog, latestVersion(), 'first visit');
  assert.equal(fromStored(JSON.stringify(V1)).seenChangelog, null, 'a save from before the field');
  const seen = fromStored(JSON.stringify({ ...V1, version: SAVE_VERSION, seenChangelog: 'v0.1.0' }));
  assert.equal(seen.seenChangelog, 'v0.1.0');
  const back = parseImport(exportSave(seen));
  assert.ok(back.ok);
  assert.equal(back.state.seenChangelog, 'v0.1.0');
  for (const bad of ['0.1.0', 'v1', 3, { v: 1 }, '<b>v1.0.0</b>']) {
    assert.equal(fromStored(JSON.stringify({ ...V1, version: SAVE_VERSION, seenChangelog: bad })).seenChangelog, null, `load drops ${JSON.stringify(bad)}`);
    assert.equal(parseImport(exported({ seenChangelog: bad })).ok, false, `import rejects ${JSON.stringify(bad)}`);
  }
});

// the shift history (P3-20)
const HC = { id: CASES[0].id, dx: CASES[0].diagnosis.options[0].id, cd: CASES[0].conduct.options[0].id, stars: 2, pts: 150, dxOk: true, cdOk: false, harm: false, unn: 0, det: false };
const ENTRY = { at: '2026-11-30T12:00:00.000Z', unit: UNITS[0].id, spec: 'internal-medicine', clock: 720, seen: 1, unseen: 4, left: 1, sat: 80, xp: 150, bonus: 0, out: false, cases: [HC] };

test('v5 → v6 starts an empty shift history; a v6 save is not migrated again', () => {
  assert.ok(SAVE_VERSION >= 6); // v7 (PLT-62) adds the goals on top
  assert.deepEqual(fromStored(JSON.stringify({ ...V1, version: 5, history: [ENTRY] })).history, []);
  assert.deepEqual(fromStored(JSON.stringify({ ...V1, version: 5 })).history, []);
  assert.deepEqual(fromStored(JSON.stringify({ ...V1, version: 6, history: [ENTRY] })).history, [ENTRY]);
  assert.deepEqual(fromStored(null).history, []);
});

test('a bad history entry is dropped on load and rejected on import; the rest of the save is kept', () => {
  const v6 = (history) => fromStored(JSON.stringify({ ...V1, version: 6, history }));
  const bads = [{ ...ENTRY, sat: 101 }, { ...ENTRY, at: 'yesterday' }, { ...ENTRY, cases: [{ ...HC, stars: 4 }] }, { ...ENTRY, out: 'no' }, 7, null];
  for (const bad of bads) {
    const s = v6([ENTRY, bad]);
    assert.deepEqual(s.history, [ENTRY]);
    assert.equal(s.xp, 1234);
    assert.equal(parseImport(exported({ history: [ENTRY, bad] })).ok, false);
  }
  // not an array: an empty history on load, a rejected import
  for (const bad of [{}, 'x', 3]) {
    assert.deepEqual(v6(bad).history, []);
    assert.equal(v6(bad).xp, 1234);
    assert.equal(parseImport(exported({ history: bad })).ok, false);
  }
});

test('history entries for content that left the game are dropped without rejecting the import', () => {
  const goneCase = { ...ENTRY, cases: [HC, { ...HC, id: 'gone-case' }] };
  const goneUnit = { ...ENTRY, unit: 'gone-unit' };
  const s = fromStored(JSON.stringify({ ...V1, version: 6, history: [goneCase, goneUnit] }));
  assert.deepEqual(s.history, [ENTRY]);
  const r = parseImport(exported({ history: [goneCase, goneUnit] }));
  assert.ok(r.ok, r.error);
  assert.deepEqual(r.state.history, [ENTRY]);
});

// the optional case ratings (PLT-109): local, per case, a history of { stars, at } with the newest last
test('case ratings: none on an older save; a history that round-trips, replaces on one screen, caps, and is checked', async () => {
  const { rateCase, RATINGS_PER_CASE } = await import('../src/game/progress.js');
  const id = CASES[0].id;
  const day = (d) => new Date(2026, 11, d, 23, 30);
  assert.deepEqual(fromStored(JSON.stringify(V1)).ratings, {});
  const s = fromStored(JSON.stringify(V1));
  rateCase(s, id, 4, false, day(4));
  rateCase(s, id, 2, true, day(4)); // a second click on the same screen replaces its line
  assert.deepEqual(s.ratings[id], [{ stars: 2, at: '2026-12-04' }]);
  rateCase(s, id, 5, false, day(9)); // "Mudar" on a later screen adds a line
  const two = [{ stars: 2, at: '2026-12-04' }, { stars: 5, at: '2026-12-09' }];
  assert.deepEqual(s.ratings[id], two);
  assert.deepEqual(fromStored(JSON.stringify(s)).ratings, { [id]: two });
  assert.deepEqual(parseImport(exportSave(s)).state.ratings, { [id]: two });
  rateCase(s, id, null, true); // "Limpar" removes only this screen's line
  assert.deepEqual(s.ratings[id], [two[0]]);
  rateCase(s, id, null, true);
  assert.deepEqual(s.ratings, {});
  // the cap: a new line over it drops the oldest only on the next new line, so "Limpar" never loses a past line
  for (let i = 0; i < RATINGS_PER_CASE; i++) rateCase(s, id, 1 + (i % 5), false, day(1 + i));
  const full = structuredClone(s.ratings[id]);
  rateCase(s, id, 5, false, day(20));
  rateCase(s, id, null, true);
  assert.deepEqual(s.ratings[id], full);
  rateCase(s, id, 5, false, day(20));
  assert.equal(fromStored(JSON.stringify(s)).ratings[id].length, RATINGS_PER_CASE); // load trims the extra line
  assert.deepEqual(parseImport(exportSave(s)).state.ratings[id], [...full.slice(1), { stars: 5, at: '2026-12-20' }]);
  rateCase(s, id, 3, false, day(21));
  assert.equal(s.ratings[id].length, RATINGS_PER_CASE + 1);
  assert.deepEqual(s.ratings[id][0], full[1]);
  // a case that left the game is dropped quietly
  assert.deepEqual(fromStored(JSON.stringify({ ...V1, ratings: { 'gone-case': [{ stars: 3, at: '2026-12-04' }] } })).ratings, {});
  for (const bad of [0, 6, 2.5, '3', null]) {
    const r = { [id]: [{ stars: bad, at: '2026-12-04' }] };
    assert.deepEqual(fromStored(JSON.stringify({ ...V1, ratings: r })).ratings, {});
    assert.equal(parseImport(exported({ ratings: r })).ok, false);
  }
  const tooMany = Array.from({ length: RATINGS_PER_CASE + 2 }, () => ({ stars: 3, at: '2026-12-04' }));
  for (const r of [[], 'x', { [id]: [] }, { [id]: tooMany }, { [id]: { stars: 3, at: '2026-12-04' } }, { [id]: [{ stars: 3, at: '4/12/2026' }] },
    { 'Bad Id': [{ stars: 3, at: '2026-12-04' }] }]) {
    assert.equal(parseImport(exported({ ratings: r })).ok, false, JSON.stringify(r));
  }
});
