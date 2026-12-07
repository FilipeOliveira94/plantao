// Unit tests for src/game/shift.js: waiting consequences (P1-06: impatience thresholds, who can leave,
// satisfaction math) and pausing the patient in the room for a new arrival (P2-12).
// Usage: node --test tools/test-shift.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  Shift, scaledTarget, IMPATIENCE_MARGIN, LEAVE_MARGIN, SATISFACTION_PENALTY, impatienceAt, leaveAt, satisfactionXp,
} from '../src/game/shift.js';
import { applyShift, RESULTS_BONUS, UNSEEN_PENALTY } from '../src/game/progress.js';
import { clockLabelAt, shownMinutes, SHIFT_MINUTES, REAL_SHIFT_MINUTES } from '../src/game/time.js';
import { UNITS, TRIAGE } from '../src/data/catalog.js';

// orders a test for the patient in the room, recording a working hypothesis first (P1-08 gates lab and imaging)
const order = (s, id) => { s.recordHypothesis(s.current.c.diagnosis.options[0].id); return s.requestExam(id); };

const UPA = UNITS.find((u) => u.type === 'upa');

// A shift whose patients all arrive at 07:00 with the given priorities; complaints follow `complain`.
function shiftWith(priorities, complain = false, opts = {}) {
  const s = new Shift({ unit: UPA, specialty: 'internal-medicine', seed: 1, ...opts });
  s.encounters = s.encounters.slice(0, priorities.length);
  s.encounters.forEach((e, i) => { e.c = { ...e.c, triage: { ...e.c.triage, priority: priorities[i] } }; e.arrivedAt = 0; });
  s.pendingEvents = [];
  s.waitRnd = () => (complain ? 0 : 0.99);
  return s;
}

test('thresholds: impatient past target + margin, leaving only for green and blue', () => {
  for (const p of Object.keys(TRIAGE)) assert.equal(impatienceAt(p), scaledTarget(p) + IMPATIENCE_MARGIN[p]);
  assert.equal(leaveAt('green'), scaledTarget('green') + LEAVE_MARGIN);
  assert.equal(leaveAt('blue'), scaledTarget('blue') + LEAVE_MARGIN);
  for (const p of ['red', 'orange', 'yellow']) assert.equal(leaveAt(p), null);
  for (const p of ['green', 'blue']) assert.ok(leaveAt(p) > impatienceAt(p), 'leaving needs a longer wait than impatience');
  assert.deepEqual(['red', 'orange', 'yellow'].map(impatienceAt), [20, 27.5, 45]);
});

test('the clock shows a fictitious 12-hour shift', () => {
  assert.equal(clockLabelAt(0), '07:00');
  assert.equal(clockLabelAt(SHIFT_MINUTES), '19:00');
  assert.equal(clockLabelAt(15), '08:00');
  assert.equal(shownMinutes(SHIFT_MINUTES), REAL_SHIFT_MINUTES);
});

test('Manchester targets scale from a 12-hour shift to the game shift', () => {
  assert.deepEqual(Object.keys(TRIAGE).map(scaledTarget), [0, 2.5, 15, 30, 60]);
  assert.ok(leaveAt('blue') > leaveAt('green'), 'blue waits longer than green before leaving');
  assert.ok(leaveAt('blue') < 180, 'a blue patient can leave within the shift');
});

test('a patient becomes impatient only after the threshold, once', () => {
  const s = shiftWith(['yellow']);
  const [e] = s.encounters;
  s.advance(impatienceAt('yellow'));
  assert.equal(e.impatient, false, 'exactly at the threshold is not past it');
  s.advance(1);
  assert.equal(e.impatient, true);
  assert.equal(s.satisfaction, 100 - SATISFACTION_PENALTY.impatient);
  s.advance(30);
  assert.equal(s.satisfaction, 100 - SATISFACTION_PENALTY.impatient, 'impatience is counted once');
});

test('red, orange and yellow never leave; green leaves after its longer wait', () => {
  const s = shiftWith(['red', 'orange', 'yellow', 'green']);
  s.advance(leaveAt('green'));
  assert.ok(s.encounters.every((e) => e.status === 'waiting'));
  const fired = s.advance(1);
  const [red, orange, yellow, green] = s.encounters;
  assert.equal(green.status, 'left');
  assert.equal(green.leftAt, s.clock);
  assert.deepEqual(fired.filter((f) => f.id === 'left').map((f) => f.enc), [green]);
  assert.match(fired.find((f) => f.id === 'left').text, /foi embora sem atendimento/);
  s.advance(500);
  for (const e of [red, orange, yellow]) { assert.equal(e.status, 'waiting'); assert.equal(e.impatient, true); }
  assert.ok(!s.queue().includes(green), 'a patient who left is not in the queue');
  assert.ok(s.unseen().includes(green), 'a patient who left counts as unseen');
});

test('a patient already seen neither gets impatient nor leaves while their tests run', () => {
  // once the results are ready the recall wait starts (PLT-140, tools/test-wait-rules.mjs)
  const s = shiftWith(['green']);
  const [e] = s.encounters;
  s.call(e);
  s.recordHypothesis(e.c.diagnosis.options[0].id);
  const { rec } = s.requestExam('troponin');
  s.sendToWait();
  s.advance(rec.readyAt - s.clock);
  assert.equal(e.impatient, false);
  assert.equal(e.recallImpatient, false);
  assert.equal(e.status, 'awaiting_results');
  assert.equal(s.satisfaction, 100);
});

test('complaints cost extra satisfaction and produce a pt-BR message', () => {
  const s = shiftWith(['yellow', 'orange'], true);
  const fired = s.advance(impatienceAt('yellow') + 1);
  const complaints = fired.filter((f) => f.id === 'complaint');
  assert.equal(complaints.length, 2);
  assert.ok(complaints.every((c) => /^(Recepção|Enfermagem): “/.test(c.text)));
  assert.equal(s.satisfaction, 100 - 2 * (SATISFACTION_PENALTY.impatient + SATISFACTION_PENALTY.complaint));
  assert.ok(s.messages.includes(complaints[0].text));
});

test('satisfaction stays within 0..100 and logs each change', () => {
  const s = shiftWith(['yellow']);
  assert.equal(s.changeSatisfaction(+20, 'test'), 100);
  assert.equal(s.changeSatisfaction(-250, 'test'), 0);
  assert.deepEqual(s.satisfactionLog.map((l) => l.delta), [0, -100]);
});

test('satisfaction XP tiers', () => {
  assert.deepEqual([100, 90, 89, 70, 69, 40, 39, 0].map(satisfactionXp), [10, 10, 0, 0, -10, -10, -20, -20]);
});

test('the shift closes when everyone is done or has left', () => {
  const s = shiftWith(['green', 'yellow']);
  const [green, yellow] = s.encounters;
  s.call(yellow); s.finish(yellow, { points: 0, stars: 0 });
  assert.equal(s.done, false);
  s.advance(leaveAt('green') + 1);
  assert.equal(green.status, 'left');
  assert.equal(s.done, true);
});

test('satisfaction changes the closing bonus, never a case score, and the bonus never goes below zero', () => {
  const state = () => ({ xp: 0, shifts: 0, cases: {}, badges: [], states: [], counters: {} });
  const s = shiftWith(['yellow']);
  const result = { points: 80, stars: 2, harmful: false, dxOk: true, cdOk: true };
  s.call(s.encounters[0]); s.finish(s.encounters[0], result);
  const full = applyShift(state(), s);
  assert.equal(full.satisfactionBonus, 10);
  s.satisfaction = 30;
  const low = applyShift(state(), s);
  assert.equal(low.satisfactionBonus, -20);
  assert.equal(full.bonus - low.bonus, 30);
  assert.equal(result.points, 80, 'the case score is untouched');
  s.satisfaction = 0; s.encounters.push(...shiftWith(['red', 'red', 'red']).encounters);
  assert.equal(applyShift(state(), s).bonus, 0);
});

test('waits stop counting at the end of the shift', () => {
  const s = shiftWith(['green', 'yellow']);
  const [green, yellow] = s.encounters;
  green.arrivedAt = 150; // at 19:00 has waited 30 min: impatient only after 45, leaves after 60
  yellow.arrivedAt = 160; // at 19:00 has waited 20 min: impatient only after 30
  s.advance(400); // a consultation running far past the end of the shift
  assert.equal(green.status, 'waiting');
  assert.ok(!green.impatient && !yellow.impatient);
  assert.equal(s.satisfaction, 100);
});

test('a departure inside a long clock jump is dated when the threshold was crossed', () => {
  const s = shiftWith(['green']);
  s.advance(170);
  assert.equal(s.encounters[0].leftAt, leaveAt('green') + 1);
});

// ---- pausing for a new arrival (P2-12) ----
const newShift = () => {
  const unit = UPA;
  return new Shift({ unit, specialty: unit.specialties[0], seed: 42 });
};

test('pause puts the patient in the room back in the queue with all progress kept', () => {
  const s = newShift();
  const [first, second] = s.encounters;
  assert.ok(s.call(first));
  const q = first.c.questions.find((x) => !x.requires);
  first.ask(q.id);
  first.examine(first.c.physical[0].id);
  const examId = Object.keys(first.c.exams || {}).find((id) => !first.c.exams[id].brought) ?? 'capillary_glucose';
  const { rec } = order(s, examId);
  const before = { spent: first.minutesSpent, seenAt: first.firstSeenAt, readyAt: rec.readyAt };

  // the next patient arrives
  s.advance(Math.max(0, second.arrivedAt - s.clock));
  assert.equal(s.pause(), first);
  assert.equal(s.current, null);
  assert.equal(first.status, 'paused');
  assert.ok(s.queue().includes(first), 'paused patient is back in the queue');
  assert.ok(first.asked.has(q.id));
  assert.equal(first.examined.size, 1);
  assert.equal(first.requested.get(examId), rec);
  assert.equal(first.minutesSpent, before.spent);
  assert.equal(rec.readyAt, before.readyAt, 'the test timer keeps running from when it was ordered');

  // the new patient is seen, then the paused one is resumed where they were
  assert.ok(s.call(second));
  assert.ok(!s.queue().includes(second));
  s.finish(second, {});
  assert.ok(s.call(first));
  assert.equal(first.status, 'in_progress');
  assert.equal(first.firstSeenAt, before.seenAt, 'the wait is counted until the first call only');
  assert.ok(first.asked.has(q.id));
});

test('pause with no one in the room does nothing', () => {
  const s = newShift();
  assert.equal(s.pause(), null);
  assert.equal(s.current, null);
});

test('a fixed case list (the guided first shift, P2-04): that case at 07:00, no random events, for any seed', () => {
  const UBS = UNITS.find((u) => u.id === 'ubs-recife');
  for (let seed = 1; seed <= 60; seed++) {
    const s = new Shift({ unit: UBS, specialty: 'internal-medicine', seed, caseIds: ['im-cystitis'], events: false });
    assert.deepEqual(s.encounters.map((e) => e.c.id), ['im-cystitis']);
    assert.equal(s.encounters[0].arrivedAt, 0);
    assert.deepEqual(s.pendingEvents, []);
  }
  // the default shift still rolls events for some seeds
  assert.ok([...Array(60).keys()].some((i) => new Shift({ unit: UBS, specialty: 'internal-medicine', seed: i + 1 }).pendingEvents.length));
});

// P1-15: the closing bonus follows the shift's results, and the badges that judge a whole shift need everyone seen
const fresh = (badges = []) => ({ xp: 0, shifts: 0, cases: {}, badges, states: [], counters: {} });
const RIGHT = { points: 240, stars: 3, harmful: false, dxOk: true, cdOk: true };
const DX_ONLY = { points: 150, stars: 2, harmful: false, dxOk: true, cdOk: false };
const ACCEPTABLE = { points: 165, stars: 2, harmful: false, dxOk: false, dxAcceptable: true, cdOk: true };
const WRONG = { points: 0, stars: 0, harmful: false, dxOk: false, cdOk: false };
const HARMFUL = { points: 60, stars: 1, harmful: true, dxOk: true, cdOk: false };
// a shift whose patients all finished with these results (and `unseen` more patients still waiting at the end)
// Splins off (P2-20): these shifts test the bonus, and four wrong cases would walk out (tools/test-splins.mjs)
function finished(results, unseen = 0) {
  const s = shiftWith(Array(results.length + unseen).fill('yellow'), false, { splins: false });
  results.forEach((r, i) => { s.call(s.encounters[i]); s.finish(s.encounters[i], { ...r }); });
  return s;
}

test('closing bonus: 50 × resolved / seen, plus the 3-star cases, unseen and satisfaction', () => {
  assert.equal(RESULTS_BONUS, 50);
  const five = (rs) => applyShift(fresh(), finished(rs));
  const none = five([WRONG, WRONG, WRONG, WRONG, DX_ONLY]);
  assert.deepEqual([none.resolved, none.seen, none.resultsBonus, none.bonus], [0, 5, 0, 10]);
  // an acceptable diagnosis with the right management counts as resolved
  const three = five([RIGHT, ACCEPTABLE, ACCEPTABLE, WRONG, DX_ONLY]);
  assert.deepEqual([three.resolved, three.resultsBonus, three.bonus], [3, 30, 30 + 10 + 10]);
  const all = five([RIGHT, RIGHT, RIGHT, RIGHT, RIGHT]);
  assert.deepEqual([all.resolved, all.resultsBonus, all.bonus], [5, 50, 50 + 50 + 10]);
  // the playtest shift of the plan: 1 all right, 2 diagnosis only, 2 both wrong
  assert.equal(five([RIGHT, DX_ONLY, DX_ONLY, WRONG, WRONG]).bonus, 10 + 10 + 10);
  // nobody seen: no results bonus; unseen patients are not in the share, they cost UNSEEN_PENALTY each
  const empty = applyShift(fresh(), finished([], 2));
  assert.deepEqual([empty.seen, empty.resultsBonus, empty.bonus], [0, 0, 0]);
  const withUnseen = applyShift(fresh(), finished([RIGHT, RIGHT], 1));
  assert.deepEqual([withUnseen.resolved, withUnseen.seen, withUnseen.resultsBonus], [2, 2, 50]);
  assert.equal(withUnseen.bonus, 50 + 20 - UNSEEN_PENALTY + 10);
});

test('primum non nocere: no harmful management and nobody unseen', () => {
  const run = (s, badges) => { const st = fresh(badges); const out = applyShift(st, s); return { ...out, owned: st.badges }; };
  assert.ok(run(finished([RIGHT, DX_ONLY])).earned.includes('primum_non_nocere'));
  const unseen = run(finished([RIGHT, DX_ONLY], 2));
  assert.ok(!unseen.earned.includes('primum_non_nocere') && !unseen.owned.includes('primum_non_nocere'));
  assert.deepEqual(unseen.blocked.find((b) => b.id === 'primum_non_nocere'), { id: 'primum_non_nocere', unseen: 2 });
  // its own condition failed: not earned, and not reported as blocked by unseen patients
  const harmful = run(finished([RIGHT, HARMFUL], 1));
  assert.ok(!harmful.earned.includes('primum_non_nocere') && !harmful.blocked.some((b) => b.id === 'primum_non_nocere'));
  // already owned: nothing to report
  assert.ok(!run(finished([RIGHT], 1), ['primum_non_nocere']).blocked.some((b) => b.id === 'primum_non_nocere'));
});

test('perfect shift: 3 stars on every patient and nobody unseen, and a patient who left counts as unseen', () => {
  assert.ok(applyShift(fresh(), finished([RIGHT, RIGHT])).earned.includes('perfect_shift'));
  const unseen = applyShift(fresh(), finished([RIGHT, RIGHT], 1));
  assert.ok(!unseen.earned.includes('perfect_shift'));
  assert.deepEqual(unseen.blocked.map((b) => b.id).sort(), ['perfect_shift', 'primum_non_nocere']);
  const notPerfect = applyShift(fresh(), finished([RIGHT, DX_ONLY], 1));
  assert.ok(!notPerfect.blocked.some((b) => b.id === 'perfect_shift'));
  // a green patient who gives up and leaves
  const s = shiftWith(['yellow', 'green']);
  const [seen, green] = s.encounters;
  s.call(seen); s.finish(seen, { ...RIGHT });
  s.advance(leaveAt('green') + 1);
  assert.equal(green.status, 'left');
  const left = applyShift(fresh(), s);
  assert.ok(!left.earned.includes('perfect_shift') && !left.earned.includes('primum_non_nocere'));
  assert.deepEqual(left.blocked.map((b) => [b.id, b.unseen]).sort(), [['perfect_shift', 1], ['primum_non_nocere', 1]]);
});

test('streak (P2-17): right cases in a row at the end of the shift; anything else breaks it', () => {
  const s = shiftWith(['green', 'green', 'green', 'green']);
  const r = (dxOk, cdOk) => ({ enc: {}, result: { dxOk, cdOk } });
  assert.equal(s.streak(), 0);
  s.results.push(r(true, true));
  assert.equal(s.streak(), 1);
  s.results.push(r(true, false)); // right diagnosis, wrong management
  assert.equal(s.streak(), 0);
  s.results.push(r(true, true), r(true, true));
  assert.equal(s.streak(), 2);
  s.results.push(r(false, true)); // a partial answer (acceptable diagnosis) is not a right one
  assert.equal(s.streak(), 0);
});
