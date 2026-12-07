// Unit tests for the waiting and test-time rules of PLT-140 (issue #140): the fast-forward in the stuck state,
// the patience of a patient whose results are ready, the time a quick test costs the consultation, and a wait in
// the room that stops when a patient arrives or when someone in the queue is about to turn impatient or leave.
// Usage: node --test tools/test-wait-rules.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { UNITS, EXAMS, QUICK_TEST_MAX } from '../src/data/catalog.js';
import { Encounter } from '../src/game/encounter.js';
import { Shift, SHIFT_MINUTES, SATISFACTION_PENALTY, RECALL_IMPATIENCE, recallLeaveAt, impatienceAt, leaveAt } from '../src/game/shift.js';
import { patienceBar, queueSummary, waitSnapshot, jumpImpact } from '../src/game/timebars.js';
import { snapshotShift, restoreShift } from '../src/game/shift-save.js';

const fakeCase = (id, priority) => ({
  id, triage: { priority }, patient: { name: id, look: {} },
  questions: [{ id: 'q1', q: 'q1', a: 'a1', key: true }], physical: [], exams: {},
  diagnosis: { options: [{ id: 'd', kind: 'correct' }] }, conduct: { options: [{ id: 'c', kind: 'correct' }] },
});
function shiftWith(patients) {
  const unit = UNITS.find((u) => u.type === 'hospital');
  const s = new Shift({ unit, specialty: unit.specialties[0], seed: 1 });
  s.pendingEvents = [];
  s.waitRnd = () => 0.99; // no complaints unless a test wants one
  s.encounters = patients.map(([priority, at], i) => { const e = new Encounter(fakeCase(`p${i}`, priority), 'hospital'); e.arrivedAt = at; return e; });
  return s;
}
// orders a test for the patient in the room, recording a working hypothesis first (P1-08 gates lab and imaging)
const order = (s, id) => { s.recordHypothesis('d'); return s.requestExam(id); };
// calls the patient, orders a lab test and sends them to the waiting room; returns when the result is ready
function sendOutForLab(s, e, id = 'cbc') {
  s.call(e);
  const { rec } = order(s, id);
  s.sendToWait();
  return rec.readyAt;
}

// --- 1. Fast-forward -------------------------------------------------------------------------------------

test('fast-forward is offered when the only patient is paused with tests still running', () => {
  const s = shiftWith([['green', 0], ['yellow', 150]]);
  const [a] = s.encounters;
  s.call(a);
  order(s, 'cbc');
  s.pause();
  assert.equal(s.current, null);
  assert.ok(a.pendingExams(s.clock).length > 0);
  assert.equal(s.canFastForward(), true);
  s.waitForNext();
  assert.equal(a.pendingExams(s.clock).length, 0, 'the fast-forward reaches the paused patient\'s result');
});

test('fast-forward is offered with tests running for someone sent out and nobody else to call', () => {
  const s = shiftWith([['green', 0]]);
  sendOutForLab(s, s.encounters[0]);
  assert.equal(s.canFastForward(), true);
});

test('fast-forward is hidden while someone can be called with something new', () => {
  // a patient never called
  let s = shiftWith([['green', 0], ['blue', 0]]);
  sendOutForLab(s, s.encounters[0]);
  assert.equal(s.canFastForward(), false);
  // a patient whose results are ready
  s = shiftWith([['green', 0], ['blue', 0], ['blue', 170]]);
  const ready = sendOutForLab(s, s.encounters[0]);
  s.advance(ready - s.clock);
  sendOutForLab(s, s.encounters[1]);
  assert.equal(s.canFastForward(), false);
  // a paused patient with nothing pending
  s = shiftWith([['green', 0], ['blue', 100]]);
  s.call(s.encounters[0]);
  s.pause();
  assert.equal(s.canFastForward(), false);
  // someone in the room, or nothing left to wait for
  s = shiftWith([['green', 0], ['blue', 100]]);
  s.call(s.encounters[0]);
  assert.equal(s.canFastForward(), false);
});

// --- 2. Patience after the results are ready ---------------------------------------------------------------

test('a results-ready patient past the threshold turns impatient, once', () => {
  const s = shiftWith([['yellow', 0]]);
  const [e] = s.encounters;
  const ready = sendOutForLab(s, e);
  s.advance(ready + RECALL_IMPATIENCE - s.clock);
  assert.equal(e.recallImpatient, false, 'at the threshold');
  s.advance(1);
  assert.equal(e.recallImpatient, true);
  const losses = s.satisfactionLog.filter((l) => l.enc === e && l.reason === 'impatient');
  assert.equal(losses.length, 1);
  assert.equal(losses[0].delta, -SATISFACTION_PENALTY.impatient);
  assert.equal(losses[0].from, ready);
  s.advance(30);
  assert.equal(s.satisfactionLog.filter((l) => l.enc === e && l.reason === 'impatient').length, 1);
  assert.equal(e.status, 'awaiting_results', 'yellow never leaves');
});

test('the recall wait starts when the last result is ready, not when the patient left the room', () => {
  const s = shiftWith([['green', 0]]);
  const [e] = s.encounters;
  const ready = sendOutForLab(s, e, 'troponin');
  assert.ok(ready - s.clock > RECALL_IMPATIENCE);
  s.advance(ready - s.clock - 1);
  assert.equal(e.recallImpatient, false);
});

test('a green patient past the leave threshold leaves, with the satisfaction and the Splin', () => {
  const s = shiftWith([['green', 0], ['blue', 170]]);
  const [e] = s.encounters;
  const splins = s.splins;
  const ready = sendOutForLab(s, e);
  const limit = recallLeaveAt('green');
  assert.ok(limit > RECALL_IMPATIENCE);
  const fired = s.advance(ready + limit + 1 - s.clock);
  assert.equal(e.status, 'left');
  assert.equal(e.leftAfterResults, true);
  assert.equal(e.leftAt, ready + limit + 1);
  assert.ok(s.satisfactionLog.some((l) => l.enc === e && l.reason === 'left' && l.delta === -SATISFACTION_PENALTY.left));
  assert.equal(s.splins, splins - 1);
  const ev = fired.find((f) => f.id === 'left');
  assert.ok(ev && /resultados/.test(ev.text), ev?.text);
  assert.ok(s.unseen().includes(e));
});

test('red, orange and yellow patients never leave after their results', () => {
  for (const p of ['red', 'orange', 'yellow']) {
    assert.equal(recallLeaveAt(p), null);
    const s = shiftWith([[p, 0]]);
    const ready = sendOutForLab(s, s.encounters[0]);
    s.advance(Math.min(SHIFT_MINUTES, ready + 100) - s.clock);
    assert.equal(s.encounters[0].status, 'awaiting_results', p);
  }
});

test('calling the patient back before the threshold costs nothing', () => {
  const s = shiftWith([['green', 0]]);
  const [e] = s.encounters;
  const ready = sendOutForLab(s, e);
  s.advance(ready + RECALL_IMPATIENCE - 2 - s.clock);
  s.call(e);
  s.advance(60);
  assert.equal(e.recallImpatient, false);
  assert.equal(s.satisfaction, 100);
});

test('a recall loss is excused while events took the time, like a first-contact wait', () => {
  const s = shiftWith([['green', 0]]);
  const [e] = s.encounters;
  const ready = sendOutForLab(s, e);
  s.loseTime(ready, ready + 15, 'system_down'); // an event held the doctor for most of the wait
  s.advance(ready + RECALL_IMPATIENCE + 1 - s.clock);
  const loss = s.satisfactionLog.find((l) => l.enc === e && l.reason === 'impatient');
  assert.ok(loss);
  assert.equal(s.excusedBy(loss), 'system_down');
  s.advance(15);
  assert.equal(s.excusedBy(loss), null, 'once the player\'s own share passes the threshold');
});

test('the queue shows a patience bar for a results-ready patient', () => {
  const s = shiftWith([['green', 0]]);
  const [e] = s.encounters;
  const ready = sendOutForLab(s, e);
  assert.equal(patienceBar(e, ready - 1), null, 'no bar while the tests run');
  const full = patienceBar(e, ready);
  assert.equal(full.left, 1);
  assert.equal(full.recall, true);
  assert.equal(full.at.impatience, ready + RECALL_IMPATIENCE);
  assert.equal(full.at.leave, ready + recallLeaveAt('green'));
  const mid = patienceBar(e, ready + RECALL_IMPATIENCE);
  assert.ok(Math.abs(mid.left - (1 - RECALL_IMPATIENCE / recallLeaveAt('green'))) < 1e-9);
  s.advance(ready + recallLeaveAt('green') - 5 - s.clock);
  const sum = queueSummary(s.queue(), s.clock);
  assert.equal(sum.leaving, 1, 'about to leave counts in the phone button');
});

test('a shift saved mid-recall restores the impatience and the wait\'s start', () => {
  // a real shift: a snapshot stores cases by id
  const unit = UNITS.find((u) => u.type === 'hospital');
  const s = new Shift({ unit, specialty: unit.specialties[0], seed: 1 });
  s.pendingEvents = [];
  const e = s.queue()[0];
  const i = s.encounters.indexOf(e);
  s.call(e);
  s.recordHypothesis(e.c.diagnosis.options[0].id);
  const { rec } = s.requestExam(Object.keys(EXAMS).find((id) => !EXAMS[id].poc));
  s.sendToWait();
  s.advance(rec.readyAt + RECALL_IMPATIENCE + 1 - s.clock);
  assert.equal(e.recallImpatient, true);
  const snap = JSON.parse(JSON.stringify(snapshotShift(s)));
  const back = restoreShift(snap).shift;
  assert.equal(back.encounters[i].recallImpatient, true);
  assert.equal(back.satisfactionLog.find((l) => l.enc === back.encounters[i] && l.reason === 'impatient').from, rec.readyAt);
  // an older save, from before these fields, loads with safe defaults
  const old = JSON.parse(JSON.stringify(snap));
  for (const x of old.encounters) { delete x.recallImpatient; delete x.leftAfterResults; delete x.time.tests; }
  for (const l of old.satisfactionLog) delete l.from;
  const o = restoreShift(old).shift;
  assert.equal(o.encounters[i].recallImpatient, false);
  assert.equal(o.encounters[i].leftAfterResults, false);
  assert.equal(o.encounters[i].time.tests, 0);
});

// --- 3. Quick tests and the consultation -------------------------------------------------------------------

test('every quick test fits the quick-test limit', () => {
  for (const [id, x] of Object.entries(EXAMS)) if (x.poc) assert.ok(x.minutes <= QUICK_TEST_MAX, `${id}: ${x.minutes}`);
});

test('waiting in the room for a quick test counts on the consultation', () => {
  const s = shiftWith([['green', 0]]);
  const [e] = s.encounters;
  s.call(e);
  const { rec } = order(s, 'rapid_dengue');
  const before = e.minutesSpent;
  s.waitInRoom();
  assert.equal(s.clock, rec.readyAt);
  assert.equal(e.minutesSpent - before, EXAMS.rapid_dengue.minutes - 1, 'the minutes left of the test, after the order');
  assert.equal(e.time.tests, EXAMS.rapid_dengue.minutes - 1);
});

test('waiting in the room for a lab test does not count on the consultation', () => {
  const s = shiftWith([['green', 0]]);
  const [e] = s.encounters;
  s.call(e);
  const { rec } = order(s, 'cbc');
  const before = e.minutesSpent;
  s.waitInRoom();
  assert.equal(s.clock, rec.readyAt);
  assert.equal(e.minutesSpent, before);
});

test('with a quick and a lab test running, only the quick test\'s minutes count', () => {
  const s = shiftWith([['green', 0]]);
  const [e] = s.encounters;
  s.call(e);
  const quick = order(s, 'rapid_covid').rec;
  const lab = order(s, 'cbc').rec;
  const before = e.minutesSpent;
  s.waitInRoom(); // to the quick result
  assert.equal(s.clock, quick.readyAt);
  const counted = e.minutesSpent - before;
  assert.ok(counted > 0);
  s.waitInRoom(); // to the lab result
  assert.equal(s.clock, lab.readyAt);
  assert.equal(e.minutesSpent - before, counted);
});

// --- A wait in the room stops at an arrival ----------------------------------------------------------------

test('a wait in the room stops when a patient arrives, and resumes', () => {
  const s = shiftWith([['green', 0], ['yellow', 20]]);
  const [a, b] = s.encounters;
  s.call(a);
  const { rec } = order(s, 'cbc');
  assert.ok(rec.readyAt > b.arrivedAt);
  s.waitInRoom();
  assert.equal(s.clock, b.arrivedAt, 'stopped at the arrival');
  assert.equal(s.current, a, 'the patient stays in the room');
  s.waitInRoom(); // "Continuar aguardando"
  assert.equal(s.clock, rec.readyAt);
});

// --- A wait in the room stops before someone in the queue turns impatient or leaves -------------------------

test('a wait in the room stops one step before a waiting patient turns impatient, then crosses on', () => {
  const s = shiftWith([['green', 0], ['yellow', 0]]);
  const [a, b] = s.encounters;
  s.call(a);
  const { rec } = order(s, 'troponin');
  const edge = Math.floor(b.arrivedAt + impatienceAt('yellow'));
  assert.ok(rec.readyAt > edge);
  const fired = s.waitInRoom();
  assert.equal(s.clock, edge, 'stopped at the last minute before the threshold');
  assert.equal(b.impatient, false, 'still in time to call them');
  const stop = fired.find((f) => f.id === 'wait_stop');
  assert.ok(stop && stop.enc === b && stop.kind === 'impatient' && stop.recall === false);
  s.waitInRoom(); // "Continuar aguardando"
  assert.equal(b.impatient, true);
  assert.equal(s.clock, rec.readyAt);
});

test('a wait in the room stops before a green patient leaves, and never for a leave that cannot happen', () => {
  const s = shiftWith([['yellow', 0], ['green', 0], ['red', 0]]);
  const [a, g] = s.encounters;
  g.impatient = true; // already impatient: the next step is leaving
  s.encounters[2].impatient = true; // red never leaves
  s.call(a);
  s.advance(leaveAt('green') - 20 - s.clock);
  order(s, 'troponin');
  const fired = s.waitInRoom();
  assert.equal(s.clock, Math.floor(leaveAt('green')));
  assert.equal(g.status, 'waiting');
  assert.equal(fired.find((f) => f.id === 'wait_stop')?.kind, 'leave');
});

test('a wait in the room stops before a patient back from tests turns impatient, results ready mid-wait included', () => {
  const s = shiftWith([['green', 0], ['yellow', 0]]);
  const [a, b] = s.encounters;
  const ready = sendOutForLab(s, b, 'blood_gas');
  s.call(a);
  const { rec } = order(s, 'abdominal_us');
  assert.ok(rec.readyAt > ready + RECALL_IMPATIENCE);
  const fired = s.waitInRoom();
  assert.equal(s.clock, ready + RECALL_IMPATIENCE);
  assert.equal(b.recallImpatient, false);
  const stop = fired.find((f) => f.id === 'wait_stop');
  assert.ok(stop && stop.enc === b && stop.kind === 'impatient' && stop.recall === true);
});

test('a jump highlights a patient back from tests who turned impatient or left', () => {
  const s = shiftWith([['green', 0], ['blue', 170]]);
  const [e] = s.encounters;
  const ready = sendOutForLab(s, e);
  s.advance(ready - s.clock);
  let before = waitSnapshot(s);
  assert.ok(before.has(e));
  s.advance(RECALL_IMPATIENCE + 1);
  assert.deepEqual(jumpImpact(s, before).map((x) => [x.enc, x.stage]), [[e, 'impatient']]);
  before = waitSnapshot(s);
  s.advance(recallLeaveAt('green'));
  assert.deepEqual(jumpImpact(s, before).map((x) => [x.enc, x.stage]), [[e, 'left']]);
});

test('two patients one step from a threshold in the same minute get a stop each', () => {
  const s = shiftWith([['green', 0], ['yellow', 0], ['yellow', 0]]);
  const [a, b, c] = s.encounters;
  s.call(a);
  order(s, 'troponin');
  const fired = s.waitInRoom();
  assert.deepEqual(fired.filter((f) => f.id === 'wait_stop').map((f) => f.enc), [b, c]);
  s.waitInRoom();
  assert.equal(b.impatient && c.impatient, true, 'waiting on crosses both');
});

test('a worsened patient gets no stop before leaving, and a stop shown late is dropped once crossed', () => {
  const s = shiftWith([['yellow', 0], ['green', 0]]);
  const [a, g] = s.encounters;
  g.impatient = true;
  g.deterioratedAt = 1; // worsened: never leaves
  s.call(a);
  order(s, 'troponin');
  assert.deepEqual(s.patienceStops(), []);
  // a card queued behind another one: once the threshold is crossed it is no longer ahead
  const t = shiftWith([['green', 0], ['yellow', 0]]);
  t.call(t.encounters[0]);
  order(t, 'troponin');
  const [stop] = t.waitInRoom().filter((f) => f.id === 'wait_stop');
  assert.equal(t.patienceStopAhead(stop), true);
  t.advance(1);
  assert.equal(t.patienceStopAhead(stop), false);
});
