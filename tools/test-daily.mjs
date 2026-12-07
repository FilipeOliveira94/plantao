// Unit tests for the daily shift (PLT-32): the draw from the day key, the attempt, the streak, the shared text, and
// the daily in the save and in a saved shift.
// Usage: node --test tools/test-daily.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { UNITS } from '../src/data/catalog.js';
import { CASES, casesFor } from '../src/data/cases/index.js';
import { Shift } from '../src/game/shift.js';
import { snapshotShift, restoreShift } from '../src/game/shift-save.js';
import { fromStored, exportSave, parseImport, LEVELS } from '../src/game/progress.js';
import { unitOpen, featureOpen, FEATURE_UNLOCKS } from '../src/game/unlocks.js';
import {
  dailyPlan, dailyView, startDaily, leaveDaily, finishDaily, streakOf, prevDay, shiftMarks, shareText, freshDaily, UNSEEN, DAILY_FEATURE,
} from '../src/game/daily.js';

const TOP = LEVELS.length;
const ALL = { ubs: 99, upa: 99, hospital: 99, picu: 99 }; // every unit goal met
const days = (from, n) => Array.from({ length: n }, (_, i) => new Date(Date.UTC(2026, 0, 1 + from + i)).toISOString().slice(0, 10));
const byId = new Map(CASES.map((c) => [c.id, c]));
const shiftOf = (plan) => new Shift({ unit: plan.unit, specialty: plan.specialty, caseIds: plan.caseIds, seed: plan.seed, daily: plan.key });
const arrivals = (s) => s.encounters.map((e) => [e.base.id, e.arrivedAt, e.dxOptions.map((o) => o.id), e.cdOptions.map((o) => o.id)]);

test('the daily opens at level 2 on the career', () => {
  assert.deepEqual(FEATURE_UNLOCKS.find((f) => f.id === DAILY_FEATURE), { id: 'daily', level: 2, label: 'Plantão do dia' });
  assert.equal(featureOpen(DAILY_FEATURE, 1), false);
  assert.equal(featureOpen(DAILY_FEATURE, 2), true);
});

test('a day key always draws the same shift: unit, specialty, cases, arrivals, options and event', () => {
  for (const key of days(0, 30)) {
    const a = dailyPlan(key, TOP, ALL), b = dailyPlan(key, TOP, ALL);
    assert.deepEqual({ ...a, unit: a.unit.id }, { ...b, unit: b.unit.id }, key);
    const sa = shiftOf(a), sb = shiftOf(b);
    assert.deepEqual(arrivals(sa), arrivals(sb), key);
    assert.deepEqual(sa.pendingEvents.map((e) => [e.id, e.at]), sb.pendingEvents.map((e) => [e.id, e.at]), key);
    assert.equal(sa.daily, key);
  }
});

test('the day is the first unit in the day\'s order the player has open: players who share it share the shift', () => {
  let shared = 0, differed = 0;
  for (const key of days(0, 120)) {
    const pro = dailyPlan(key, TOP, ALL);
    const fresh = dailyPlan(key, 1, {});
    assert.ok(unitOpen(fresh.unit, 1, {}), key);
    assert.ok(unitOpen(pro.unit, TOP, ALL), key);
    if (unitOpen(pro.unit, 1, {})) {
      // the top player's unit is open at level 1 too, so it came first for both
      assert.equal(fresh.unit.id, pro.unit.id, key);
      assert.deepEqual([fresh.specialty, fresh.caseIds, fresh.seed], [pro.specialty, pro.caseIds, pro.seed], key);
      shared++;
    } else differed++;
  }
  assert.ok(shared > 0 && differed > 0, `shared ${shared}, differed ${differed}`);
});

test('the draw uses every open unit and specialty over time', () => {
  const seen = new Set();
  for (const key of days(0, 365)) { const p = dailyPlan(key, 1, {}); seen.add(`${p.unit.id}/${p.specialty}`); }
  const want = UNITS.filter((u) => u.unlockLevel === 1).flatMap((u) => u.specialties.map((s) => `${u.id}/${s}`));
  assert.deepEqual([...seen].sort(), want.sort());
});

test('five different cases from the unit\'s pool, never a follow-up, whatever the save holds', () => {
  for (const key of days(0, 200)) {
    const p = dailyPlan(key, TOP, ALL);
    assert.equal(p.caseIds.length, 5, key);
    assert.equal(new Set(p.caseIds).size, 5, key);
    const pool = new Set(casesFor(p.specialty, p.unit.type).map((c) => c.id));
    for (const id of p.caseIds) {
      assert.ok(pool.has(id), `${key} ${id}`);
      assert.notEqual(byId.get(id).type, 'follow_up', `${key} ${id}`);
    }
    assert.ok(Number.isInteger(p.seed) && p.seed >= -(2 ** 31) && p.seed < 2 ** 31);
  }
  // the save's completed cases do not change the shift (caseIds win over completedCases)
  const p = dailyPlan('2026-12-06', TOP, ALL);
  const done = Object.fromEntries(p.caseIds.map((id) => [id, 3]));
  const s = new Shift({ unit: p.unit, specialty: p.specialty, caseIds: p.caseIds, seed: p.seed, completedCases: done });
  assert.deepEqual(arrivals(s), arrivals(shiftOf(p)));
});

test('the day key follows Brasília midnight', () => {
  assert.equal(dailyView(freshDaily(), new Date('2026-12-06T02:59:59Z')).key, '2026-12-05');
  assert.equal(dailyView(freshDaily(), new Date('2026-12-06T03:00:00Z')).key, '2026-12-06');
  assert.equal(dailyView(freshDaily(), new Date('2026-12-06T03:00:00Z')).left, 86_400_000);
  for (const [k, prev] of [['2026-12-06', '2026-12-05'], ['2027-01-01', '2026-12-31'], ['2028-03-01', '2028-02-29'], ['2026-03-01', '2026-02-28']]) {
    assert.equal(prevDay(k), prev);
  }
});

const plan = (key) => dailyPlan(key, TOP, ALL);

test('one attempt a day: start uses it, leaving ends it, and neither can run again that day', () => {
  const d = freshDaily();
  assert.equal(startDaily(d, plan('2026-12-06')), true);
  assert.equal(d.day.status, 'started');
  assert.equal(startDaily(d, plan('2026-12-06')), false);
  assert.equal(leaveDaily(d, '2026-12-05'), false, 'another day is not this attempt');
  assert.equal(leaveDaily(d, '2026-12-06'), true);
  assert.equal(d.day.status, 'left');
  assert.equal(startDaily(d, plan('2026-12-06')), false);
  assert.equal(finishDaily(d, '2026-12-06', [3], 100), false, 'a left attempt does not finish');
  assert.deepEqual(d.streak, { count: 0, best: 0, last: null });
  // the next day opens a new attempt
  assert.equal(dailyView(d, new Date('2026-12-07T12:00:00Z')).today, null);
  assert.equal(startDaily(d, plan('2026-12-07')), true);
});

test('the streak counts consecutive finished days, shows 0 after a missed day, and keeps the best', () => {
  const d = freshDaily();
  const play = (key, finish = true) => { startDaily(d, plan(key)); return finish ? finishDaily(d, key, [3, 2, 1, 0, UNSEEN], 500) : leaveDaily(d, key); };
  play('2026-12-01'); play('2026-12-02'); play('2026-12-03');
  assert.deepEqual(d.streak, { count: 3, best: 3, last: '2026-12-03' });
  assert.deepEqual(streakOf(d, '2026-12-03'), { count: 3, best: 3 });
  assert.deepEqual(streakOf(d, '2026-12-04'), { count: 3, best: 3 }, 'today not played yet: the streak holds');
  assert.deepEqual(streakOf(d, '2026-12-05'), { count: 0, best: 3 }, 'yesterday missed: shown as 0');
  assert.deepEqual(d.streak, { count: 3, best: 3, last: '2026-12-03' }, 'a read writes nothing');
  play('2026-12-04', false); // a left day breaks it too
  assert.deepEqual(streakOf(d, '2026-12-05'), { count: 0, best: 3 });
  play('2026-12-05');
  assert.deepEqual(d.streak, { count: 1, best: 3, last: '2026-12-05' });
  // a day counts once
  assert.equal(finishDaily(d, '2026-12-05', [3], 1), false);
  assert.equal(d.streak.count, 1);
});

test('a daily started before Brasília midnight and finished after counts for the day it started', () => {
  const d = freshDaily();
  startDaily(d, plan('2026-12-01')); finishDaily(d, '2026-12-01', [3], 10);
  startDaily(d, plan('2026-12-02'));
  // finished at 00:30 of the 3rd: still the 2nd's attempt, and it extends the streak
  assert.equal(finishDaily(d, '2026-12-02', [3, 3], 20), true);
  assert.deepEqual(d.streak, { count: 2, best: 2, last: '2026-12-02' });
  const v = dailyView(d, new Date('2026-12-03T03:30:00Z'));
  assert.equal(v.key, '2026-12-03');
  assert.equal(v.today, null, 'the 3rd is still open');
  assert.equal(v.streak.count, 2);
});

test('the shared text: date, unit and specialty, one group per patient, XP and streak, with no case names', () => {
  const day = { key: '2026-12-06', status: 'done', unit: 'upa-belem', spec: 'internal-medicine', marks: [3, 2, 3, UNSEEN, 1], xp: 612 };
  assert.equal(shareText(day, 4), 'Plantão do dia · 06/12/2026\nUPA 24h Igarapé Azul · Clínica Médica\n⭐⭐⭐ ⭐⭐ ⭐⭐⭐ ✖️ ⭐\n+612 XP · 🔥 4 dias seguidos');
  assert.match(shareText({ ...day, marks: [0, 3] }, 1), /\n— ⭐⭐⭐\n\+612 XP · 🔥 1 dia seguido$/);
  const p = plan('2026-12-06');
  const text = shareText({ ...day, unit: p.unit.id, spec: p.specialty }, 1);
  for (const id of p.caseIds) assert.ok(!text.includes(byId.get(id).patient.name), id);
  assert.ok(!/https?:/.test(text), 'no link');
});

test('marks follow the patients in arrival order: stars when seen, UNSEEN otherwise', () => {
  const s = shiftOf(plan('2026-12-06'));
  const [a, , c] = s.encounters;
  s.results.push({ enc: c, result: { stars: 0 } }, { enc: a, result: { stars: 3 } });
  assert.deepEqual(shiftMarks(s), [3, UNSEEN, 0, UNSEEN, UNSEEN]);
});

test('the save keeps the daily: old saves start empty, export and import carry it, bad values are refused', () => {
  assert.deepEqual(fromStored(JSON.stringify({ version: 8, xp: 10 })).daily, freshDaily());
  assert.deepEqual(fromStored(null).daily, freshDaily());
  const s = fromStored(null);
  startDaily(s.daily, plan('2026-12-06'));
  finishDaily(s.daily, '2026-12-06', [3, 2, 1, 0, UNSEEN], 612);
  const back = parseImport(exportSave(s));
  assert.equal(back.ok, true);
  assert.deepEqual(back.state.daily, s.daily);
  assert.deepEqual(fromStored(JSON.stringify(JSON.parse(exportSave(s)))).daily, s.daily);
  const base = JSON.parse(exportSave(s));
  const bads = [
    null, [], { day: null }, { day: null, streak: { count: 2, best: 1, last: null } }, { day: null, streak: { count: -1, best: 0, last: null } },
    { day: null, streak: { count: 0, best: 0, last: '6/12/2026' } },
    { ...s.daily, day: { ...s.daily.day, status: 'won' } }, { ...s.daily, day: { ...s.daily.day, marks: [4] } },
    { ...s.daily, day: { ...s.daily.day, marks: Array(9).fill(3) } }, { ...s.daily, day: { ...s.daily.day, xp: -1 } },
    { ...s.daily, day: { ...s.daily.day, key: '2026-12-6' } }, { ...s.daily, day: { ...s.daily.day, spec: 'Bad Spec' } },
  ];
  for (const bad of bads) {
    const raw = { ...base, daily: bad };
    assert.equal(parseImport(JSON.stringify(raw)).ok, false, JSON.stringify(bad));
    assert.deepEqual(fromStored(JSON.stringify(raw)).daily, freshDaily(), JSON.stringify(bad));
  }
  // a unit the game no longer has drops the attempt and keeps the streak
  const gone = { ...base, daily: { ...s.daily, day: { ...s.daily.day, unit: 'gone-unit' } } };
  assert.deepEqual(parseImport(JSON.stringify(gone)).state.daily, { day: null, streak: s.daily.streak });
});

test('a saved daily shift keeps its day; a snapshot from before reads as a normal shift', () => {
  const s = shiftOf(plan('2026-12-06'));
  const snap = JSON.parse(JSON.stringify(snapshotShift(s)));
  assert.equal(snap.daily, '2026-12-06');
  assert.equal(restoreShift(snap).shift.daily, '2026-12-06');
  const { daily, ...old } = snap;
  assert.equal(restoreShift(old).shift.daily, null);
  for (const bad of ['2026-12-6', 7, {}, true]) assert.equal(restoreShift({ ...snap, daily: bad }), null, JSON.stringify(bad));
  const normal = new Shift({ unit: UNITS[0], specialty: 'internal-medicine', seed: 1 });
  assert.equal(snapshotShift(normal).daily, null);
});
