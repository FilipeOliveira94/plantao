// Splins (P2-20): a shift's lives, what spends and refills them, and the coordinator's walk-out at 0.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Shift, splinsFor, PATIENTS_PER_SHIFT } from '../src/game/shift.js';
import { applyShift, SHIFT_WIDE_BADGES } from '../src/game/progress.js';
import { UNITS } from '../src/data/catalog.js';

const UPA = UNITS.find((u) => u.type === 'upa');
const RIGHT = { points: 200, stars: 3, harmful: false, dxOk: true, dxAcceptable: false, cdOk: true };
const PARTIAL = { points: 120, stars: 2, harmful: false, dxOk: false, dxAcceptable: true, cdOk: true };
const WRONG_DX = { points: 60, stars: 1, harmful: false, dxOk: false, dxAcceptable: false, cdOk: true };
const WRONG_CD = { points: 100, stars: 2, harmful: false, dxOk: true, dxAcceptable: false, cdOk: false };
const HARMFUL = { points: 40, stars: 1, harmful: true, dxOk: true, dxAcceptable: false, cdOk: false };

// a shift whose patients all arrive at 07:00 as yellow (they never leave), with no events
function shiftOf(n = 5, opts = {}) {
  const s = new Shift({ unit: UPA, specialty: 'internal-medicine', seed: 1, ...opts });
  s.encounters = s.encounters.slice(0, n);
  s.encounters.forEach((e) => { e.c = { ...e.c, triage: { ...e.c.triage, priority: 'yellow' } }; e.arrivedAt = 0; });
  s.pendingEvents = [];
  s.waitRnd = () => 0.99;
  return s;
}
const play = (s, r) => { const e = s.queue()[0]; s.call(e); s.finish(e, { ...r }); return s.results.at(-1).result; };

test('a shift starts with 60% of its patients in Splins, rounded, at least 1 (P2-26)', () => {
  assert.equal(splinsFor(5), 3);
  assert.equal(splinsFor(4), 2);
  assert.equal(splinsFor(1), 1);
  assert.deepEqual([0, 2, 3, 6, 10, 12].map(splinsFor), [1, 1, 2, 4, 6, 7]);
  const s = new Shift({ unit: UPA, specialty: 'internal-medicine', seed: 1 });
  assert.equal(s.maxSplins, splinsFor(s.encounters.length));
  assert.equal(s.splins, s.maxSplins);
});

test('every unit type plays 5 patients, the PICU included (P2-26)', () => {
  assert.deepEqual(PATIENTS_PER_SHIFT, { default: 5 });
  for (const type of new Set(UNITS.map((u) => u.type))) assert.equal(PATIENTS_PER_SHIFT[type] ?? PATIENTS_PER_SHIFT.default, 5, type);
  const picu = UNITS.find((u) => u.type === 'picu');
  const s = new Shift({ unit: picu, specialty: 'picu', seed: 1 });
  assert.equal(s.encounters.length, 5);
  assert.equal(s.maxSplins, 3);
});

test('a wrong diagnosis or management costs one; a right case gives one back; a partial one changes nothing', () => {
  const s = shiftOf();
  assert.deepEqual(play(s, WRONG_DX).splin, { delta: -1, harmful: false });
  assert.equal(s.splins, 2);
  assert.deepEqual(play(s, PARTIAL).splin, { delta: 0, harmful: false });
  assert.equal(s.splins, 2);
  assert.deepEqual(play(s, RIGHT).splin, { delta: 1, harmful: false });
  assert.equal(s.splins, 3);
  // never past the shift's maximum
  assert.deepEqual(play(s, RIGHT).splin, { delta: 0, harmful: false, full: true });
  assert.equal(s.splins, 3);
  // a harmful management costs one, marked for the stronger effect
  assert.deepEqual(play(s, HARMFUL).splin, { delta: -1, harmful: true });
  assert.equal(s.splins, 2);
});

test('a wrong management with the right diagnosis still costs one, once per patient', () => {
  const s = shiftOf();
  play(s, WRONG_CD);
  assert.equal(s.splins, 2);
  assert.equal(s.splinLog.length, 1);
});

test('a patient who leaves unseen costs one, unless a random event caused the wait', () => {
  const s = shiftOf(3);
  s.encounters[0].c = { ...s.encounters[0].c, triage: { ...s.encounters[0].c.triage, priority: 'green' } };
  s.call(s.encounters[1]);
  let left;
  while (!left) left = s.advance(1).find((ev) => ev.id === 'left');
  assert.equal(left.splin, -1);
  assert.equal(s.splins, 2);
  assert.equal(s.splinLog.at(-1).reason, 'left');

  // the same wait, but most of it lost to a random event (P1-09): no Splin, and the message says so
  const t = shiftOf(3);
  t.encounters[0].c = { ...t.encounters[0].c, triage: { ...t.encounters[0].c.triage, priority: 'green' } };
  t.call(t.encounters[1]);
  t.loseTime(0, 200, 'system_down');
  let gone;
  while (!gone) gone = t.advance(1).find((ev) => ev.id === 'left');
  assert.equal(gone.splin, 0);
  assert.equal(gone.excused, 'system_down');
  assert.match(gone.splinText, /imprevisto/);
  assert.equal(t.splins, 3);
});

test('at 0 the coordinator takes over: the room empties and the shift ends', () => {
  const s = shiftOf(5);
  play(s, WRONG_DX);
  play(s, WRONG_DX);
  const e = s.queue()[0];
  s.call(e);
  assert.equal(s.walkedOut, null);
  play(s, WRONG_CD); // the patient called above is in the room: call() is refused, finish ends them
  assert.equal(s.splins, 0);
  assert.deepEqual(s.walkedOut, { at: s.clock });
  assert.ok(s.done);
  assert.equal(s.call(s.queue()[0]), false);
  const clock = s.clock;
  assert.deepEqual(s.tick(60_000), []);
  assert.deepEqual(s.waitForNext(), []);
  assert.deepEqual(s.advance(5), []);
  assert.equal(s.clock, clock);
  // the patients not finished count as unseen
  assert.equal(s.unseen().length, 2);
});

test('a walk-out while a patient is in the room sends them back and closes their span', () => {
  const s = shiftOf(4);
  s.splins = 1;
  s.encounters[3].c = { ...s.encounters[3].c, triage: { ...s.encounters[3].c.triage, priority: 'blue' } };
  const e = s.encounters[0];
  s.call(e);
  while (!s.walkedOut) s.advance(1);
  assert.equal(s.current, null);
  assert.equal(e.status, 'paused');
  assert.notEqual(e.roomSpans.at(-1).to, null);
  assert.ok(s.done);
});

test('the tutorial shift (splins: false) neither spends nor gives any', () => {
  const s = shiftOf(5, { splins: false });
  play(s, WRONG_DX); play(s, HARMFUL); play(s, WRONG_CD); play(s, WRONG_DX);
  assert.equal(s.splins, s.maxSplins);
  assert.equal(s.walkedOut, null);
  assert.equal(s.results[0].result.splin, undefined);
});

test('a walk-out keeps case XP, gives no closing bonus and no shift-wide badges', () => {
  const s = shiftOf(5);
  for (const r of [WRONG_DX, RIGHT, HARMFUL, WRONG_CD, WRONG_DX]) if (!s.walkedOut) play(s, r);
  assert.ok(s.walkedOut);
  const st = { xp: 500, cases: {}, badges: [], states: [], shifts: 0 };
  const out = applyShift(st, s);
  assert.equal(out.walkedOut, true);
  assert.equal(out.bonus, 0);
  assert.equal(st.xp, 500);
  assert.deepEqual(out.blocked, []);
  for (const id of SHIFT_WIDE_BADGES) assert.ok(!st.badges.includes(id), id);
  // the shift still counts
  assert.equal(st.shifts, 1);
  assert.ok(st.badges.includes('first_shift'));
});

test('a walk-out withholds perfect_shift and primum_non_nocere even when their own conditions hold', () => {
  const s = shiftOf(3);
  play(s, RIGHT);
  s.walkOut(); // as if patients had left
  const st = { xp: 0, cases: {}, badges: [], states: [], shifts: 0 };
  const out = applyShift(st, s);
  assert.deepEqual(out.earned.filter((id) => SHIFT_WIDE_BADGES.includes(id)), []);
  assert.equal(out.bonus, 0);
});
