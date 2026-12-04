// Unit tests for the case logbook (PLT-33): the entries and their order, the counts, the unit a retry plays in and
// what a retry writes to the save.
// Usage: node --test tools/test-logbook.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { logbookEntries, logbookCounts, practiceUnit, MASTERED_STARS } from '../src/game/logbook.js';
import { fromStored, applyPractice } from '../src/game/progress.js';
import { Shift } from '../src/game/shift.js';
import { UNITS, SPECIALTIES } from '../src/data/catalog.js';
import { CASES } from '../src/data/cases/index.js';

const fresh = () => fromStored(null);
const byId = (id) => CASES.find((c) => c.id === id);

test('an empty save has an empty logbook and counts every case in the game', () => {
  const s = fresh();
  assert.deepEqual(logbookEntries(s), []);
  assert.deepEqual(logbookCounts(s), { seen: 0, total: CASES.length });
});

test('entries list finished cases only, missed first, then by specialty and data order', () => {
  const s = fresh();
  s.cases = { 'picu-dka': 1, 'peds-asthma': 3, 'im-cap': 3, 'im-stemi': 0, 'peds-bronchiolitis': 2 };
  const e = logbookEntries(s);
  assert.deepEqual(e.map((x) => x.id), ['im-stemi', 'peds-bronchiolitis', 'picu-dka', 'im-cap', 'peds-asthma']);
  assert.deepEqual(e.map((x) => x.missed), [true, true, true, false, false]);
  assert.deepEqual(e.map((x) => x.stars), [0, 2, 1, 3, 3]);
  assert.equal(e[0].case, byId('im-stemi'));
  assert.deepEqual(logbookCounts(s), { seen: 5, total: CASES.length });
  // the specialty order is the catalog's
  assert.deepEqual(Object.keys(SPECIALTIES).slice(0, 3), ['internal-medicine', 'pediatrics', 'picu']);
  assert.equal(MASTERED_STARS, 3);
});

test('a case id no longer in the game never reaches the logbook (the save normalizer drops it)', () => {
  const s = fromStored(JSON.stringify({ version: 6, cases: { 'im-cap': 2, 'gone-case': 1 } }));
  assert.deepEqual(logbookEntries(s).map((x) => x.id), ['im-cap']);
});

test('every case has a unit to retry it in, where it occurs', () => {
  for (const c of CASES) {
    for (const level of [1, 10]) {
      const u = practiceUnit(c, level);
      assert.ok(u, c.id);
      assert.ok(c.settings.includes(u.type) && u.specialties.includes(c.specialty), `${c.id} in ${u.id}`);
    }
  }
});

test('a retry prefers the unlocked unit of the newest shift that had the case, else the first unlocked one', () => {
  const stemi = byId('im-stemi');
  const fit = UNITS.filter((u) => stemi.settings.includes(u.type) && u.specialties.includes(stemi.specialty));
  assert.ok(fit.length >= 2, 'the test needs a case found in two units');
  const [first, second] = fit;
  const entry = (unit, id) => ({ unit, cases: [{ id }] });
  assert.equal(practiceUnit(stemi, 10).id, first.id);
  assert.equal(practiceUnit(stemi, 10, [entry(second.id, 'im-stemi'), entry(first.id, 'im-stemi')]).id, second.id);
  // a newer shift without the case does not count
  assert.equal(practiceUnit(stemi, 10, [entry(first.id, 'im-cap'), entry(second.id, 'im-stemi')]).id, second.id);
  // a unit the player no longer has unlocked falls back to an unlocked one
  const locked = fit.find((u) => u.unlockLevel > 1);
  if (locked) assert.notEqual(practiceUnit(stemi, 1, [entry(locked.id, 'im-stemi')]).id, locked.id);
  // a PICU case below its unlock level still gets its unit, so the logbook never offers a dead button
  const picu = byId('picu-dka');
  assert.equal(practiceUnit(picu, 1).type, 'picu');
});

test('a retry raises the best stars and changes nothing else in the save', () => {
  const s = fresh();
  s.cases = { 'peds-bronchiolitis': 1 };
  s.xp = 500; s.shifts = 2; s.badges = ['first_shift']; s.counters.cleanStreak = 2; s.states = ['PE'];
  const before = structuredClone(s);
  assert.equal(applyPractice(s, 'peds-bronchiolitis', 3), true);
  assert.equal(s.cases['peds-bronchiolitis'], 3);
  const after = structuredClone(s);
  delete before.cases; delete after.cases;
  assert.deepEqual(after, before);
  // a lower or equal try leaves the best alone
  assert.equal(applyPractice(s, 'peds-bronchiolitis', 2), false);
  assert.equal(applyPractice(s, 'peds-bronchiolitis', 3), false);
  assert.equal(s.cases['peds-bronchiolitis'], 3);
});

test('a retry of a case never finished before records it, even at 0 stars', () => {
  const s = fresh();
  assert.equal(applyPractice(s, 'im-cap', 0), false);
  assert.equal(s.cases['im-cap'], 0);
});

test('the retry shift is that case alone, with no events, deterioration or Splins to spend', () => {
  const c = byId('peds-bronchiolitis');
  const unit = practiceUnit(c, 1);
  const s = new Shift({ unit, specialty: c.specialty, caseIds: [c.id], events: false, deterioration: false, splins: false });
  assert.deepEqual(s.encounters.map((e) => e.base.id), [c.id]);
  assert.equal(s.encounters[0].arrivedAt, 0);
  assert.deepEqual(s.pendingEvents, []);
  assert.equal(s.deterioration, false);
  assert.equal(s.splinsOn, false);
});
