// Unit tests for deterioration while waiting (P1-07): src/game/deterioration.js and its use in Encounter and Shift.
// Runs on a test-only fixture case (tools/fixtures/deterioration-case.mjs), never on real content.
// Usage: node --test tools/test-deterioration.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Shift, impatienceAt, leaveAt } from '../src/game/shift.js';
import { Encounter } from '../src/game/encounter.js';
import { ShiftClock } from '../src/game/clock.js';
import { DETERIORATION_MARGIN, deteriorateAt, worsenedCase } from '../src/game/deterioration.js';
import { SHIFT_MINUTES, REAL_SECONDS_PER_MINUTE, clockLabelAt } from '../src/game/time.js';
import { UNITS, TRIAGE, ACTION_COST } from '../src/data/catalog.js';
import { CASES } from '../src/data/cases/index.js';
import { fixtureCase } from './fixtures/deterioration-case.mjs';
import { correctId } from '../src/game/answers.js';

const UPA = UNITS.find((u) => u.type === 'upa');
// the first whole internal minute past the deterioration point, for a patient who arrived at minute 0
const worsensAt = (priority) => Math.floor(deteriorateAt(priority)) + 1;

/** A shift holding the fixture patient (arrived at `arrivedAt`) plus `others`, with no random events or complaints. */
function fixtureShift({ priority = 'orange', arrivedAt = 0, others = [], deterioration = true, seed = 1 } = {}) {
  const s = new Shift({ unit: UPA, specialty: 'internal-medicine', seed, deterioration });
  const e = new Encounter(fixtureCase(priority), 'upa');
  e.arrivedAt = arrivedAt;
  s.encounters = [...others, e];
  s.pendingEvents = [];
  s.waitRnd = () => 0.99;
  return { s, e };
}

test('the deterioration point is the impatience threshold plus a margin, and fits the shift for any arrival', () => {
  for (const p of Object.keys(TRIAGE)) assert.equal(deteriorateAt(p), impatienceAt(p) + DETERIORATION_MARGIN);
  for (const p of ['orange', 'yellow']) assert.ok(deteriorateAt(p) + 120 < SHIFT_MINUTES, `${p}: the last arrival can still worsen`);
  // impatience always comes first, and a green or blue patient worsens before they would leave
  for (const p of Object.keys(TRIAGE)) assert.ok(deteriorateAt(p) > impatienceAt(p));
  for (const p of ['green', 'blue']) assert.ok(deteriorateAt(p) < leaveAt(p));
});

test('below the point nothing changes; one minute past it the case in play becomes the worsened case, once', () => {
  const { s, e } = fixtureShift();
  const base = e.c;
  const at = worsensAt('orange');
  s.advance(at - 1);
  assert.equal(e.c, base);
  assert.equal(e.deterioratedAt, null);
  const fired = s.advance(1);
  const ev = fired.filter((f) => f.id === 'deteriorated');
  assert.equal(ev.length, 1);
  assert.equal(ev[0].enc, e);
  assert.equal(ev[0].from, 'orange');
  assert.equal(ev[0].to, 'red');
  assert.equal(ev[0].urgent, true);
  assert.match(ev[0].text, /Paciente Teste/);
  assert.match(ev[0].text, /classificação de risco/);
  assert.ok(s.messages.includes(ev[0].text));
  assert.equal(e.deterioratedAt, at);
  assert.equal(e.base, base, 'the case as written is kept');
  assert.equal(e.arrivalPriority, 'orange');
  const c = e.c;
  assert.equal(c.id, base.id);
  assert.equal(c.triage.priority, 'red');
  assert.deepEqual(c.triage.vitals, base.deterioration.vitals);
  assert.equal(c.triage.note, base.triage.note, 'the triage note stays; the reassessment note is apart');
  assert.equal(c.triage.reassessment, base.deterioration.note);
  assert.equal(c.opening, base.deterioration.opening);
  assert.equal(c.questions.find((q) => q.id === 'q2').a, base.deterioration.questions.q2);
  assert.equal(c.questions.find((q) => q.id === 'q1').a, base.questions.find((q) => q.id === 'q1').a);
  assert.equal(c.physical.find((p) => p.id === 'geral').finding, base.deterioration.physical.geral);
  assert.equal(c.physical.find((p) => p.id === 'abdome').finding, base.physical.find((p) => p.id === 'abdome').finding);
  assert.equal(c.physical.find((p) => p.id === 'pele').key, true, 'the reassessment item is key');
  assert.equal(c.exams.cbc.result, base.deterioration.exams.cbc.result);
  assert.equal(c.exams.cbc.relevance, 'key', 'an exam override keeps the relevance');
  assert.equal(correctId(c.diagnosis), 'dx_b');
  assert.equal(correctId(c.conduct), 'cd_b');
  assert.deepEqual(c.references, ['Referência de teste A.', 'Referência de teste B.'], 'references merged without repeats');
  // the written case is untouched
  assert.equal(base.triage.priority, 'orange');
  assert.equal(base.physical.find((p) => p.id === 'pele').key, undefined);
  s.advance(100);
  assert.equal(e.deterioratedAt, at, 'it worsens once');
});

test('the worsened options are reshuffled from the path lists, the same way for the same seed', () => {
  const run = () => { const { s, e } = fixtureShift({ seed: 7 }); s.advance(100); return e; };
  const a = run();
  const b = run();
  assert.deepEqual(a.dxOptions.map((o) => o.id), b.dxOptions.map((o) => o.id));
  assert.deepEqual([...a.dxOptions].map((o) => o.id).sort(), a.c.diagnosis.options.map((o) => o.id).sort());
  assert.deepEqual([...a.cdOptions].map((o) => o.id).sort(), a.c.conduct.options.map((o) => o.id).sort());
  assert.ok(a.dxOptions.every((o) => a.c.diagnosis.options.includes(o)), 'the options shown are the path options');
});

test('deterioration does not change arrivals, events or the options of a real shift', () => {
  for (const seed of [1, 2, 3, 42, 99]) {
    const on = new Shift({ unit: UPA, specialty: 'internal-medicine', seed });
    const off = new Shift({ unit: UPA, specialty: 'internal-medicine', seed, deterioration: false });
    assert.deepEqual(on.encounters.map((e) => [e.c.id, e.arrivedAt, e.dxOptions.map((o) => o.id)]), off.encounters.map((e) => [e.c.id, e.arrivedAt, e.dxOptions.map((o) => o.id)]));
    assert.deepEqual(on.pendingEvents.map((x) => [x.id, x.at]), off.pendingEvents.map((x) => [x.id, x.at]));
  }
});

test('a long clock jump dates the worsening at the crossing, not at the end of the jump', () => {
  const { s, e } = fixtureShift();
  s.advance(120);
  assert.equal(e.deterioratedAt, worsensAt('orange'));
});

test('a patient called before the point never worsens, nor do paused or awaiting-results patients', () => {
  // called and finished in time
  {
    const { s, e } = fixtureShift();
    s.advance(worsensAt('orange') - 1);
    s.call(e);
    s.advance(100);
    assert.equal(e.deterioratedAt, null);
    assert.equal(e.c, e.base);
  }
  // paused back to the queue
  {
    const { s, e } = fixtureShift();
    s.advance(5);
    s.call(e);
    s.pause();
    s.advance(150);
    assert.equal(e.status, 'paused');
    assert.equal(e.deterioratedAt, null);
  }
  // sent to wait for results
  {
    const { s, e } = fixtureShift();
    s.advance(5);
    s.call(e);
    s.recordHypothesis('dx_a');
    s.requestExam('cbc');
    s.sendToWait();
    s.advance(150);
    assert.equal(e.status, 'awaiting_results');
    assert.equal(e.deterioratedAt, null);
  }
});

test('the queue reorders on the new priority', () => {
  const other = new Encounter(CASES.find((c) => c.triage.priority === 'orange' && !c.deterioration), 'upa');
  other.arrivedAt = 0;
  const { s, e } = fixtureShift({ others: [other] });
  assert.deepEqual(s.queue(), [other, e], 'same priority, same arrival: list order');
  s.advance(worsensAt('orange'));
  assert.deepEqual(s.queue(), [e, other], 'the worsened patient goes ahead');
});

test('a worsened green patient never leaves', () => {
  const { s, e } = fixtureShift({ priority: 'green' });
  s.advance(SHIFT_MINUTES);
  assert.equal(e.deterioratedAt, worsensAt('green'));
  assert.equal(e.status, 'waiting');
  assert.equal(e.leftAt, null);
  assert.ok(!s.satisfactionLog.some((l) => l.reason === 'left'));
  assert.ok(s.queuePaid(new Encounter(fixtureCase(), 'upa')).every((p) => p.soon !== 'leave'), 'never shown as about to leave');
});

test('no worsening once the shift is over', () => {
  const { s, e } = fixtureShift({ arrivedAt: SHIFT_MINUTES - 10 });
  s.advance(SHIFT_MINUTES + 200);
  assert.equal(e.deterioratedAt, null);
});

test('reassessment: the decision waits for the path item, examined at the usual cost', () => {
  const { s, e } = fixtureShift();
  assert.equal(e.needsReassessment, false, 'a patient who has not worsened needs no reassessment');
  s.advance(worsensAt('orange'));
  s.call(e);
  assert.equal(e.needsReassessment, true);
  assert.equal(e.reassessItem.id, 'pele');
  assert.throws(() => e.score({ diagnosisId: 'dx_b', conductId: 'cd_b', now: s.clock }), /reassess pele/, 'no score before the reassessment');
  const before = e.minutesSpent;
  s.current.examine('geral');
  assert.equal(e.needsReassessment, true, 'another item does not count');
  s.current.examine('pele');
  assert.equal(e.needsReassessment, false);
  assert.equal(e.minutesSpent - before, 2 * ACTION_COST.physical);
  assert.equal(e.examined.size, 2);
});

test('the score uses the worsened lists and says when the patient worsened, at no cost', () => {
  const { s, e } = fixtureShift();
  s.advance(worsensAt('orange'));
  s.call(e);
  e.examine('pele');
  const good = e.score({ diagnosisId: 'dx_b', conductId: 'cd_b', now: s.clock });
  assert.equal(good.dxOk, true);
  assert.equal(good.cdOk, true);
  const line = good.lines.find((l) => /Piorou na espera/.test(l.label));
  assert.ok(line, 'a line says the patient worsened');
  assert.equal(line.v, 0);
  assert.match(line.label, new RegExp(clockLabelAt(worsensAt('orange'))));
  assert.deepEqual(good.deteriorated, { at: worsensAt('orange'), from: 'orange', to: 'red' });
  const old = e.score({ diagnosisId: 'dx_a', conductId: 'cd_a', now: s.clock });
  assert.equal(old.dxOk, false, 'the answer for the state at arrival is no longer right');
  assert.equal(old.cdOk, false);
  // a patient who did not worsen has no such line
  const { s: s2, e: e2 } = fixtureShift();
  s2.call(e2);
  const fine = e2.score({ diagnosisId: 'dx_a', conductId: 'cd_a', now: s2.clock });
  assert.equal(fine.dxOk, true);
  assert.equal(fine.deteriorated, null);
  assert.ok(!fine.lines.some((l) => /Piorou/.test(l.label)));
});

test('impatience and the wait penalty keep the priority at arrival', () => {
  const { s, e } = fixtureShift();
  s.advance(50);
  assert.equal(e.c.triage.priority, 'red');
  assert.equal(e.impatient, true);
  assert.equal(s.satisfactionLog.filter((l) => l.enc === e && l.reason === 'impatient').length, 1, 'impatient once, at the orange threshold');
  assert.equal(s.satisfactionLog.find((l) => l.reason === 'impatient').limit, impatienceAt('orange'));
  s.call(e);
  e.examine('pele');
  const r = e.score({ diagnosisId: 'dx_b', conductId: 'cd_b', now: s.clock });
  const wait = r.lines.find((l) => /Espera acima/.test(l.label));
  assert.equal(wait.v, -Math.ceil(50 - impatienceAt('orange')));
});

test('real time worsens a patient at the same minute as a jump would; a held clock never does', () => {
  const { s, e } = fixtureShift();
  const clock = new ShiftClock(s);
  const per = REAL_SECONDS_PER_MINUTE * 1000;
  clock.step(per * (worsensAt('orange') - 1));
  assert.equal(e.deterioratedAt, null);
  clock.hold('modal');
  assert.deepEqual(clock.step(per * 100), []);
  assert.equal(e.deterioratedAt, null, 'a held clock passes no time');
  clock.release('modal');
  const fired = clock.step(per);
  assert.ok(fired.some((f) => f.id === 'deteriorated'));
  assert.equal(e.deterioratedAt, worsensAt('orange'));
});

test('a shift with deterioration off (the guided first shift) never worsens anyone', () => {
  const { s, e } = fixtureShift({ deterioration: false });
  s.advance(SHIFT_MINUTES);
  assert.equal(e.deterioratedAt, null);
  assert.equal(e.c, e.base);
});

test('worsenedCase is null for a case without a path', () => {
  const c = CASES.find((x) => !x.deterioration);
  assert.equal(worsenedCase(c), null);
  const e = new Encounter(c, 'upa');
  assert.equal(e.deteriorate(10), false);
  assert.equal(e.deterioratedAt, null);
});
