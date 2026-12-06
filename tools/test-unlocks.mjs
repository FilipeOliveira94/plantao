// Unit tests for the unlocks on every level (PLT-31): each level opens something, some units also ask for a goal
// (finished shifts at a type of unit), the save counts those shifts, and every reader uses one rule for "open".
// Usage: node --test tools/test-unlocks.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { UNITS } from '../src/data/catalog.js';
import { CASES } from '../src/data/cases/index.js';
import { LEVELS, SAVE_VERSION, careerTrack, applyShift, fromStored, exportSave, parseImport } from '../src/game/progress.js';
import { unitOpen, unitGoal, goalLabel, openUnits, newlyOpen, featureOpen, reachLabel, FEATURE_UNLOCKS } from '../src/game/unlocks.js';
import { goalAvailable, GOALS } from '../src/game/goals.js';
import { practiceUnit } from '../src/game/logbook.js';

const TOP = LEVELS.length;
const byId = (id) => UNITS.find((u) => u.id === id);
const goalUnits = UNITS.filter((u) => u.goal);

test('every level from 2 to 10 unlocks something, listed on the career track', () => {
  const track = careerTrack(0);
  for (const l of track.slice(1)) assert.ok(l.unlocks.length + l.features.length > 0, `level ${l.number} unlocks nothing`);
  for (const f of FEATURE_UNLOCKS) assert.ok(f.level >= 1 && f.level <= TOP && f.label, f.id);
});

test('at least three units ask for a goal besides XP, each a known unit type and a positive count', () => {
  assert.ok(goalUnits.length >= 3);
  const types = new Set(UNITS.map((u) => u.type));
  for (const u of goalUnits) {
    assert.ok(types.has(u.goal.unitType), u.id);
    assert.ok(Number.isInteger(u.goal.shifts) && u.goal.shifts > 0, u.id);
    // a goal is reachable with the units open before it: some unit of that type opens at a lower level, with no goal
    assert.ok(UNITS.some((o) => o.type === u.goal.unitType && o.unlockLevel < u.unlockLevel && !o.goal), u.id);
  }
});

test('units grow with the career: within a type, a later unit serves more people; each has a reach', () => {
  for (const u of UNITS) assert.ok(Number.isInteger(u.reach) && u.reach > 0, u.id);
  for (const a of UNITS) for (const b of UNITS) {
    if (a.type === b.type && a.unlockLevel < b.unlockLevel) assert.ok(a.reach < b.reach, `${a.id} vs ${b.id}`);
  }
});

test('a unit opens with its level, and with its goal when it has one', () => {
  const u = goalUnits[0];
  const n = u.goal.shifts;
  assert.equal(unitOpen(u, u.unlockLevel - 1, { [u.goal.unitType]: n }), false, 'goal met, level not');
  assert.equal(unitOpen(u, u.unlockLevel, { [u.goal.unitType]: n - 1 }), false, 'level met, goal not');
  assert.equal(unitOpen(u, u.unlockLevel, {}), false);
  assert.equal(unitOpen(u, u.unlockLevel, { [u.goal.unitType]: n }), true);
  // shifts at another type do not count
  const other = UNITS.map((x) => x.type).find((t) => t !== u.goal.unitType);
  assert.equal(unitOpen(u, TOP, { [other]: 99 }), false);
  // a unit with no goal opens on its level alone
  const plain = UNITS.find((x) => !x.goal && x.unlockLevel > 1);
  assert.equal(unitOpen(plain, plain.unlockLevel - 1), false);
  assert.equal(unitOpen(plain, plain.unlockLevel), true);
  assert.deepEqual(unitGoal(plain), null);
  assert.deepEqual(unitGoal(u, { [u.goal.unitType]: n + 5 }), { done: n, target: n, met: true });
  assert.deepEqual(openUnits(1).map((x) => x.id), UNITS.filter((x) => x.unlockLevel === 1).map((x) => x.id));
});

test('goal and reach labels read as the player sees them', () => {
  assert.equal(goalLabel({ unitType: 'upa', shifts: 3 }), 'Conclua 3 plantões em UPA');
  assert.equal(goalLabel({ unitType: 'picu', shifts: 3 }), 'Conclua 3 plantões na UTI Pediátrica');
  assert.equal(reachLabel(9000), '9 mil pessoas');
  assert.equal(reachLabel(120000), '120 mil pessoas');
  assert.equal(reachLabel(1200000), '1,2 milhão de pessoas');
  assert.equal(reachLabel(6000000), '6 milhões de pessoas');
});

test('the career track shows each goal with the player\'s progress', () => {
  const u = goalUnits[0];
  const row = careerTrack(LEVELS[TOP - 1].xp, { [u.goal.unitType]: 1 })[u.unlockLevel - 1].unlocks.find((x) => x.unit === u);
  assert.deepEqual(row.goal, { done: 1, target: u.goal.shifts, met: false });
});

test('newlyOpen lists what opened between two moments, by level or by goal', () => {
  const fort = byId('hospital-fortaleza');
  assert.equal(fort.goal.unitType, 'upa');
  // by goal: level 5 already, the third UPA shift opens Fortaleza
  assert.deepEqual(newlyOpen({ level: 5, counts: { upa: 2 } }, { level: 5, counts: { upa: 3 } }).units.map((u) => u.id), ['hospital-fortaleza']);
  // by level: reaching 4 opens Salvador; Fortaleza waits for its goal even at level 5
  assert.deepEqual(newlyOpen({ level: 3, counts: {} }, { level: 5, counts: {} }).units.map((u) => u.id), ['upa-salvador']);
  assert.deepEqual(newlyOpen({ level: 5, counts: { upa: 3 } }, { level: 5, counts: { upa: 4 } }).units, []);
  assert.equal(featureOpen('not-a-feature', 1), true);
});

// a finished shift as applyShift reads it
const shiftAt = (unit, walkedOut = null) => ({ unit, specialty: unit.specialties[0], results: [], unseen: () => [], walkedOut, satisfaction: 100 });

test('a finished shift counts toward its unit type; one the coordinator took over does not', () => {
  const s = fromStored(null);
  assert.deepEqual(s.counters.shiftsByType, {});
  const upa = byId('upa-belem');
  applyShift(s, shiftAt(upa));
  applyShift(s, shiftAt(upa));
  applyShift(s, shiftAt(upa, { at: 300 }));
  applyShift(s, shiftAt(byId('ubs-recife')));
  assert.deepEqual(s.counters.shiftsByType, { upa: 2, ubs: 1 });
});

const entry = (unit, out = false) => ({ at: '2026-11-30T12:00:00.000Z', unit, spec: 'internal-medicine', clock: 720, seen: 0, unseen: 5, left: 0, sat: 100, xp: 0, bonus: 0, out, cases: [] });

test('v7 → v8 gives an existing save credit from its history, without shifts the coordinator took over', () => {
  assert.equal(SAVE_VERSION, 8);
  const v7 = { version: 7, xp: 9000, counters: { cleanStreak: 2 }, history: [entry('upa-belem'), entry('upa-belem'), entry('upa-belem', true), entry('picu-poa'), entry('gone-unit')] };
  const s = fromStored(JSON.stringify(v7));
  assert.deepEqual(s.counters, { cleanStreak: 2, shiftsByType: { upa: 2, picu: 1 } });
  // a v7 save with no history or counters starts at zero
  assert.deepEqual(fromStored(JSON.stringify({ version: 7, xp: 10 })).counters, { cleanStreak: 0, shiftsByType: {} });
});

test('the counts survive the history cap: they live in the save, not in the history', () => {
  const s = fromStored(JSON.stringify({ version: 8, xp: 10, counters: { cleanStreak: 0, shiftsByType: { upa: 7 } }, history: [] }));
  assert.equal(s.counters.shiftsByType.upa, 7);
  assert.equal(parseImport(exportSave(s)).state.counters.shiftsByType.upa, 7);
});

test('bad counts fall back on load and are refused on import; unknown types are dropped', () => {
  const base = JSON.parse(exportSave(fromStored(null)));
  for (const bad of [[], 'x', { upa: -1 }, { upa: 1.5 }, { upa: '3' }]) {
    const raw = { ...base, counters: { cleanStreak: 0, shiftsByType: bad } };
    assert.deepEqual(fromStored(JSON.stringify(raw)).counters.shiftsByType, {}, JSON.stringify(bad));
    assert.equal(parseImport(JSON.stringify(raw)).ok, false, JSON.stringify(bad));
  }
  const odd = { ...base, counters: { cleanStreak: 0, shiftsByType: { upa: 2, spaceship: 4 } } };
  assert.deepEqual(parseImport(JSON.stringify(odd)).state.counters.shiftsByType, { upa: 2 });
});

test('goals and the logbook use the same rule: a goal-locked unit is not the player\'s yet', () => {
  for (const g of Object.values(GOALS)) assert.equal(goalAvailable(g, TOP), goalAvailable(g, TOP, { ubs: 9, upa: 9, hospital: 9, picu: 9 }), g.id);
  const fort = byId('hospital-fortaleza');
  const c = CASES.find((x) => x.specialty === 'internal-medicine' && x.settings.includes('hospital'));
  // the newest shift was in Fortaleza, but at level 5 with no UPA shifts it is closed: the retry goes elsewhere
  const history = [{ ...entry(fort.id), cases: [{ id: c.id }] }];
  assert.notEqual(practiceUnit(c, 5, history, {}).id, fort.id);
  assert.equal(practiceUnit(c, 5, history, { upa: 3 }).id, fort.id);
});
