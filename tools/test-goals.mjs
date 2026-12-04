// Unit tests for the daily and weekly goals (PLT-62): the date keys in Brasília time, the seeded draw and its
// unlock filter, each goal's count over history entries, single payment, and the save field.
// Usage: node --test tools/test-goals.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GOALS, DAILY_XP, WEEKLY_XP, periodKeys, timeLeft, leftLabel, drawGoals, goalAvailable, ensureGoals, goalProgress, payGoals } from '../src/game/goals.js';
import { fromStored, parseImport, exportSave, SAVE_VERSION } from '../src/game/progress.js';
import { UNITS } from '../src/data/catalog.js';
import { CASES } from '../src/data/cases/index.js';

const fresh = () => fromStored(null);
const at = (iso) => new Date(iso);
const unitOf = (type) => UNITS.find((u) => u.type === type);
const MAX_LEVEL = Math.max(...UNITS.map((u) => u.unlockLevel));

// a history entry as recordShift writes it; `cases` takes partial case fields
function entry({ when = '2026-12-04T15:00:00Z', type = 'ubs', spec = 'internal-medicine', unseen = 0, out = false, cases = [{}] } = {}) {
  return {
    at: at(when).toISOString(), unit: unitOf(type).id, spec, clock: 600, seen: cases.length, unseen, left: 0, sat: 100,
    xp: 100, bonus: 0, out,
    cases: cases.map((c) => ({ id: CASES[0].id, dx: null, cd: null, stars: 1, pts: 50, dxOk: false, cdOk: false, harm: false, unn: 0, det: false, ...c })),
  };
}

// a state whose goals for the day and week are the ones given
function withGoals(day, week, now = at('2026-12-04T15:00:00Z')) {
  const s = fresh();
  const k = periodKeys(now);
  s.goals = { day: { key: k.day, ids: day, paid: [] }, week: { key: k.week, ids: week, paid: [] } };
  return s;
}

test('the day and the week follow Brasília time', () => {
  // 02:59 UTC is still 23:59 of the day before in Brasília (UTC-3)
  assert.equal(periodKeys(at('2026-12-04T02:59:00Z')).day, '2026-12-03');
  assert.equal(periodKeys(at('2026-12-04T03:00:00Z')).day, '2026-12-04');
  // Sunday 23:59 in Brasília is still the old week; Monday 00:00 starts the next
  assert.equal(periodKeys(at('2026-12-07T02:59:00Z')).week, '2026-W49');
  assert.equal(periodKeys(at('2026-12-07T03:00:00Z')).week, '2026-W50');
  // ISO weeks across a new year
  assert.equal(periodKeys(at('2027-01-01T15:00:00Z')).week, '2026-W53');
  assert.equal(periodKeys(at('2027-01-04T15:00:00Z')).week, '2027-W01');
});

test('the time left runs to Brasília midnight and to Monday', () => {
  // Friday 12:00 in Brasília
  const left = timeLeft(at('2026-12-04T15:00:00Z'));
  assert.equal(left.day, 12 * 3600_000);
  assert.equal(left.week, 12 * 3600_000 + 2 * 86_400_000);
  // Sunday 23:30: both end in 30 minutes
  const sunday = timeLeft(at('2026-12-07T02:30:00Z'));
  assert.equal(sunday.day, 30 * 60_000);
  assert.equal(sunday.week, 30 * 60_000);
  assert.equal(leftLabel(12 * 3600_000 + 12 * 60_000), '12 h 12 min');
  assert.equal(leftLabel(3 * 86_400_000 + 4 * 3600_000), '3 d 4 h');
  assert.equal(leftLabel(30_000), '1 min');
});

test('the draw is the same for a date, three daily goals of different families and one weekly goal', () => {
  const seen = new Set();
  for (let d = 1; d <= 28; d++) {
    const key = `2026-12-${String(d).padStart(2, '0')}`;
    for (const level of [1, 2, MAX_LEVEL]) {
      const ids = drawGoals('day', key, level);
      assert.deepEqual(drawGoals('day', key, level), ids);
      assert.equal(ids.length, 3);
      assert.equal(new Set(ids.map((id) => GOALS[id].family)).size, 3, `${key}: ${ids}`);
      assert.ok(ids.every((id) => GOALS[id].period === 'day'));
      seen.add(ids.join());
    }
    const week = drawGoals('week', `2026-W${String(d).padStart(2, '0')}`, 1);
    assert.equal(week.length, 1);
    assert.equal(GOALS[week[0]].period, 'week');
  }
  assert.ok(seen.size > 10, 'the draw varies across days');
});

test('the draw only offers goals the unlocked units allow', () => {
  const level1 = UNITS.filter((u) => u.unlockLevel === 1);
  // the level-1 pool names the UBS, the UPA and both specialties: the data must still offer them at level 1
  for (const type of ['ubs', 'upa']) assert.ok(level1.some((u) => u.type === type), `no level-1 ${type}`);
  for (const spec of ['internal-medicine', 'pediatrics']) assert.ok(level1.some((u) => u.specialties.includes(spec)), `no level-1 ${spec}`);
  const banned = ['unit-hospital', 'unit-picu', 'stars-picu', 'w-units-3', 'w-picu-2'];
  for (let d = 1; d <= 60; d++) {
    const key = `2027-${String(1 + Math.floor((d - 1) / 28)).padStart(2, '0')}-${String(1 + ((d - 1) % 28)).padStart(2, '0')}`;
    const ids = [...drawGoals('day', key, 1), ...drawGoals('week', key, 1)];
    assert.ok(!ids.some((id) => banned.includes(id)), `${key} drew ${ids} at level 1`);
  }
  for (const id of banned) assert.equal(goalAvailable(GOALS[id], 1), false, id);
  // every goal in the pool can be drawn by someone: none needs a unit the game does not have
  for (const g of Object.values(GOALS)) assert.ok(goalAvailable(g, MAX_LEVEL), g.id);
  // a goal with a requirement is drawn once it is unlocked
  assert.equal(goalAvailable(GOALS['unit-hospital'], 2), true);
  assert.equal(goalAvailable(GOALS['unit-picu'], 3), true);
});

test('the goals are fixed when first seen: a level-up the same day keeps them, the next day redraws', () => {
  const s = fresh();
  const noon = at('2026-12-04T15:00:00Z');
  assert.equal(ensureGoals(s, noon, 1), true);
  const first = structuredClone(s.goals);
  assert.equal(ensureGoals(s, at('2026-12-04T23:00:00Z'), MAX_LEVEL), false);
  assert.deepEqual(s.goals, first);
  assert.equal(ensureGoals(s, at('2026-12-05T15:00:00Z'), MAX_LEVEL), true);
  assert.equal(s.goals.day.key, '2026-12-05');
  assert.deepEqual(s.goals.week, first.week); // same ISO week
  assert.deepEqual(s.goals.day.ids, drawGoals('day', '2026-12-05', MAX_LEVEL));
});

test('each goal counts the shifts it describes', () => {
  const c = (id, es) => GOALS[id].count(es);
  // a shift the coordinator took over (P2-20) is not a finished one
  assert.equal(c('unit-ubs', [entry({ type: 'ubs' }), entry({ type: 'upa' }), entry({ type: 'ubs', out: true })]), 1);
  assert.equal(c('unit-hospital', [entry({ type: 'hospital' })]), 1);
  assert.equal(c('stars-pediatrics', [entry({ spec: 'pediatrics', cases: [{ stars: 3 }, { stars: 2 }] }), entry({ spec: 'internal-medicine', cases: [{ stars: 3 }] })]), 1);
  // shift-wide goals need every patient seen and no walk-out
  assert.equal(c('clean-tests', [entry({ cases: [{ unn: 0 }, { unn: 0 }] })]), 1);
  assert.equal(c('clean-tests', [entry({ cases: [{ unn: 0 }, { unn: 1 }] })]), 0);
  assert.equal(c('clean-tests', [entry({ unseen: 1 })]), 0);
  assert.equal(c('clean-tests', [entry({ out: true })]), 0);
  assert.equal(c('clean-tests', [entry({ cases: [] })]), 0);
  assert.equal(c('no-harm', [entry({ cases: [{ harm: true }] })]), 0);
  assert.equal(c('no-harm', [entry()]), 1);
  assert.equal(c('all-seen', [entry(), entry({ unseen: 2 })]), 1);
  // case goals count the finished cases of a walked-out shift too
  assert.equal(c('dx-4', [entry({ out: true, cases: [{ dxOk: true }, { dxOk: true }] }), entry({ cases: [{ dxOk: true }, { dxOk: false }] })]), 3);
  assert.equal(c('stars-3x3', [entry({ cases: [{ stars: 3 }, { stars: 3 }, { stars: 1 }] })]), 2);
  assert.equal(c('w-shifts-5', [entry(), entry({ out: true }), entry({ unseen: 3 })]), 2);
  assert.equal(c('w-picu-2', [entry({ type: 'picu', spec: 'picu', out: true })]), 0);
  assert.equal(c('w-specs', [entry({ spec: 'pediatrics' }), entry({ spec: 'pediatrics' })]), 1);
  assert.equal(c('w-specs', [entry({ spec: 'pediatrics' }), entry({ spec: 'internal-medicine' })]), 2);
  assert.equal(c('w-perfect', [entry({ cases: [{ stars: 3 }, { stars: 3 }] }), entry({ unseen: 1, cases: [{ stars: 3 }] })]), 1);
  assert.equal(c('w-units-3', [entry({ type: 'ubs' }), entry({ type: 'upa' }), entry({ type: 'ubs' })]), 2);
  assert.equal(c('w-picu-2', [entry({ type: 'picu', spec: 'picu' })]), 1);
});

test('a met goal pays once, and only shifts of its day or week count', () => {
  const s = withGoals(['unit-ubs', 'stars-3x3', 'all-seen'], ['w-shifts-5']);
  s.history = [entry({ when: '2026-12-03T15:00:00Z', type: 'ubs' })]; // yesterday
  const now = at('2026-12-04T15:00:00Z');
  assert.deepEqual(payGoals(s, now, 1), []);
  s.history.unshift(entry({ type: 'ubs', unseen: 1 }));
  const xp = s.xp;
  const paid = payGoals(s, now, 1);
  assert.deepEqual(paid.map((g) => [g.id, g.xp]), [['unit-ubs', DAILY_XP]]);
  assert.equal(s.xp, xp + DAILY_XP);
  assert.deepEqual(s.goals.day.paid, ['unit-ubs']);
  // a second UBS shift pays nothing more; the progress shows the goal done
  s.history.unshift(entry({ type: 'ubs', cases: [{ stars: 3 }, { stars: 3 }, { stars: 3 }] }));
  const second = payGoals(s, now, 1);
  assert.deepEqual(second.map((g) => g.id), ['stars-3x3', 'all-seen']);
  assert.equal(s.xp, xp + 3 * DAILY_XP);
  const p = goalProgress(s, now);
  assert.ok(p.day.items.every((it) => it.done));
  assert.deepEqual(p.week.items.map((it) => [it.count, it.target, it.done, it.xp]), [[3, 5, false, WEEKLY_XP]]);
  // two more this week (one of them yesterday) complete the weekly goal
  s.history.push(entry({ when: '2026-12-01T15:00:00Z' }));
  s.history.unshift(entry());
  assert.deepEqual(payGoals(s, now, 1).map((g) => [g.id, g.xp]), [['w-shifts-5', WEEKLY_XP]]);
  assert.deepEqual(payGoals(s, now, 1), []);
});

test('a shift that ends after midnight counts for the new day', () => {
  // yesterday's goals include the UBS shift; the shift ends at 00:20 on the 4th in Brasília
  const s = withGoals(['unit-ubs', 'dx-4', 'no-harm'], ['w-dx-15'], at('2026-12-03T15:00:00Z'));
  const late = at('2026-12-04T03:20:00Z');
  s.history = [entry({ when: late.toISOString(), type: 'ubs' })];
  const xp = s.xp;
  const paid = payGoals(s, late, 1);
  const today = drawGoals('day', '2026-12-04', 1);
  assert.equal(s.goals.day.key, '2026-12-04');
  assert.deepEqual(s.goals.day.ids, today);
  // one finished UBS shift with every patient seen, no harm and no unnecessary test meets these goals
  const met = today.filter((id) => ['unit-ubs', 'clean-tests', 'no-harm', 'all-seen'].includes(id));
  assert.deepEqual(paid.map((g) => g.id), met);
  assert.equal(s.xp, xp + met.length * DAILY_XP);
  // the same shift pays nothing for yesterday's goals: a day that lacks a goal it meets pays none of it
  const withoutUbs = withGoals(['dx-4', 'no-harm', 'stars-3x3'], ['w-dx-15'], late);
  withoutUbs.history = s.history;
  assert.deepEqual(payGoals(withoutUbs, late, 1).map((g) => g.id), ['no-harm']);
});

test('the save keeps the goals and checks them on import', () => {
  assert.equal(SAVE_VERSION, 7);
  assert.deepEqual(fresh().goals, { day: null, week: null });
  // a v6 save migrates with no goals drawn
  assert.deepEqual(fromStored(JSON.stringify({ version: 6, xp: 50, history: [] })).goals, { day: null, week: null });
  const s = withGoals(['unit-ubs', 'dx-4', 'all-seen'], ['w-dx-15']);
  s.goals.day.paid = ['dx-4'];
  assert.deepEqual(fromStored(JSON.stringify(s)).goals, s.goals);
  const imported = parseImport(exportSave(s));
  assert.equal(imported.ok, true);
  assert.deepEqual(imported.state.goals, s.goals);
  // ids the game no longer has are dropped, and a paid id must be one of the period's goals
  const odd = structuredClone(s);
  odd.goals.day.ids = ['unit-ubs', 'gone-goal', 'w-dx-15'];
  odd.goals.day.paid = ['unit-ubs', 'dx-4'];
  assert.deepEqual(fromStored(JSON.stringify(odd)).goals.day, { key: s.goals.day.key, ids: ['unit-ubs'], paid: ['unit-ubs'] });
  // malformed: the stored save falls back to no goals; an import is refused
  for (const goals of [[], { day: { key: 'today', ids: [], paid: [] }, week: null }, { day: null, week: { key: '2026-W49', ids: ['a', 'b'], paid: [] } },
    { day: { key: '2026-12-04', ids: ['UNIT'], paid: [] }, week: null }, { day: { key: '2026-12-04', ids: [], paid: 'x' }, week: null }]) {
    const bad = { ...structuredClone(s), goals };
    assert.deepEqual(fromStored(JSON.stringify(bad)).goals, { day: null, week: null }, JSON.stringify(goals));
    const r = parseImport(JSON.stringify({ app: 'plantao', ...bad }));
    assert.equal(r.ok, false, JSON.stringify(goals));
    assert.match(r.error, /goals/);
  }
});
