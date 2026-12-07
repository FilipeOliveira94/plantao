// Unit tests for a saved shift in progress (P3-14, src/game/shift-save.js): a snapshot restores the same shift,
// play goes on exactly as without the reload, and a snapshot that cannot be trusted is dropped.
// Usage: node --test tools/test-shift-save.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Shift, DEFERRED_RESULT } from '../src/game/shift.js';
import { Encounter } from '../src/game/encounter.js';
import { snapshotShift, restoreShift, SNAPSHOT_FORMAT } from '../src/game/shift-save.js';
import { UNITS, EXAMS } from '../src/data/catalog.js';
import { CASES } from '../src/data/cases/index.js';
import { correctId } from '../src/game/answers.js';

const UPA = UNITS.find((u) => u.type === 'upa');
const UBS = UNITS.find((u) => u.type === 'ubs');
const json = (x) => JSON.parse(JSON.stringify(x));
const reload = (s, view) => restoreShift(json(snapshotShift(s, view)));

// Every field of a shift and an encounter, written out independently of the snapshot: Sets and Maps as arrays,
// encounters inside the shift as their index, case objects as their id, random streams as their state.
function dump(shift) {
  const idx = (e) => shift.encounters.indexOf(e);
  const walk = (v, top = false) => {
    if (typeof v === 'function') return v.state ? { rnd: v.state() } : undefined;
    if (v instanceof Encounter) return top ? encDump(v) : { enc: idx(v) };
    if (v instanceof Set) return [...v].map((x) => walk(x));
    if (v instanceof Map) return [...v].map(([k, x]) => [k, walk(x)]);
    if (Array.isArray(v)) return v.map((x) => walk(x));
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    return v;
  };
  const encDump = (e) => Object.fromEntries(Object.entries(e).map(([k, v]) => [k, k === 'base' || k === 'c' ? v.id + (v === e.base ? '' : ':worse') : walk(v)]));
  return Object.fromEntries(Object.entries(shift).map(([k, v]) => {
    if (k === 'encounters') return [k, v.map((e) => walk(e, true))];
    if (k === 'unit') return [k, v.id];
    return [k, walk(v)];
  }));
}

const firstOption = (e) => e.c.diagnosis.options[0].id;
const labOf = (e) => Object.keys(EXAMS).find((id) => !EXAMS[id].poc && !e.requested.has(id));
const pocOf = (e) => Object.keys(EXAMS).find((id) => EXAMS[id].poc && !e.requested.has(id));
const finishWithRight = (s, e) => {
  const r = e.score({ diagnosisId: correctId(e.c.diagnosis), conductId: correctId(e.c.conduct), now: s.clock, excusedWait: s.excusedWait(e) });
  s.finish(e, r);
  return r;
};

/** A shift played part of the way: questions, exams, tests (with a lab delay), a pause, a finished case, events. */
function playedShift(seed = 7) {
  const s = new Shift({ unit: UPA, specialty: 'internal-medicine', seed });
  s.scheduleEvent('lab_delay', 3);
  s.scheduleEvent('companion_complaint', 40);
  const a = s.queue()[0];
  s.call(a);
  for (const q of a.availableQuestions.slice(0, 2)) { a.ask(q.id); s.spend(2); }
  a.examine(a.c.physical[0].id); s.spend(2);
  s.recordHypothesis(firstOption(a));
  s.requestExam(labOf(a));
  s.requestExam(pocOf(a));
  s.tick(25_000);
  s.sendToWait();
  while (!s.queue().some((e) => e.status === 'waiting')) s.waitForNext();
  const b = s.queue().find((e) => e.status === 'waiting');
  s.call(b);
  b.ask(b.availableQuestions[0].id); s.spend(2);
  b._resume = { tab: 'history', decision: { dx: firstOption(b), cd: null, hx: null } };
  b._tabs = { opened: new Set(['triage', 'history']), readySeen: 0 };
  s.pause();
  s.call(b);
  finishWithRight(s, b);
  const waiting = () => s.queue().find((e) => e.status === 'waiting');
  while (!waiting()) s.waitForNext();
  const c = waiting();
  s.call(c);
  c.ask(c.availableQuestions[0].id); s.spend(2);
  s.tick(12_345);
  return s;
}

/** The same moves on any copy of a shift: plays it to the end and returns what fired along the way. */
function playOn(s) {
  const out = [];
  const log = (fired) => out.push(...fired.map((f) => f.text));
  for (let guard = 0; guard < 400 && !s.done; guard++) {
    if (s.current) {
      const e = s.current;
      const q = e.availableQuestions.find((x) => !e.asked.has(x.id));
      if (q && e.asked.size < 4) { e.ask(q.id); log(s.spend(2)); continue; }
      if (!e.hypothesis) s.recordHypothesis(firstOption(e));
      if (e.requested.size < 2 && !s.over) { log(s.requestExam(labOf(e)).fired); continue; }
      if (e.needsReassessment) { e.examine(e.reassessItem.id); log(s.spend(2)); continue; }
      out.push(finishWithRight(s, e).points);
      continue;
    }
    const next = s.queue().find((e) => e.status !== 'awaiting_results' || e.pendingExams(s.clock).length === 0);
    if (next && !s.over) { s.call(next); continue; }
    log(s.tick(10_000));
  }
  return out;
}

test('a restored shift holds every field of the saved one', () => {
  const s = playedShift();
  const back = reload(s, { tab: 'history', decision: { dx: null, cd: null, hx: firstOption(s.current) } });
  assert.ok(back);
  assert.deepEqual(dump(back.shift), dump(s));
  assert.deepEqual(back.view, { tab: 'history', decision: { dx: null, cd: null, hx: firstOption(s.current) } });
  // references stay references: the patient in the room, the finished result and the complaint's patient
  assert.ok(back.shift.encounters.includes(back.shift.current));
  assert.equal(back.shift.results[0].enc.status, 'done');
  assert.ok(back.shift.effects.some((f) => f.id === 'lab_delay'));
});

test('play after a restore goes exactly as it would have without the reload', () => {
  for (const seed of [7, 11, 23]) {
    const s = playedShift(seed);
    const { shift: back } = reload(s);
    assert.deepEqual(playOn(back), playOn(s), `seed ${seed}`);
    assert.deepEqual(dump(back), dump(s), `seed ${seed}`);
    assert.ok(s.done);
  }
});

test('every field of Shift and Encounter is saved or rebuilt on restore', () => {
  // a new field fails here until shift-save.js handles it (and SNAPSHOT_FORMAT is bumped, unless an older snapshot
  // without it reads correctly as is, like `daily`, PLT-32, PLT-35's tier and preceptorStopped, and PLT-229's names)
  const SHIFT = ['unit', 'unitType', 'specialty', 'daily', 'rnd', 'clock', 'realMs', 'labExtra', 'effects', 'messages', 'results', 'satisfaction',
    'satisfactionLog', 'lostSpans', 'waitRnd', 'deterioration', 'optionRnd', 'encounters', 'eventRnd', 'pendingEvents', 'current',
    'splinsOn', 'maxSplins', 'splins', 'splinLog', 'walkedOut', 'tier'];
  const ENC = ['base', 'c', 'deterioratedAt', 'unitType', 'asked', 'examined', 'requested', 'minutesSpent', 'time', 'roomSpans', 'roomWaits',
    'arrivedAt', 'firstSeenAt', 'status', 'impatient', 'leftAt', 'log', 'hypothesis', 'dxOptions', 'cdOptions', '_resume', '_tabs', 'budgetScale', 'preceptorStopped', 'recallImpatient', 'leftAfterResults', 'names'];
  const s = playedShift();
  assert.deepEqual(Object.keys(s).sort(), [...SHIFT].sort());
  for (const e of s.encounters) for (const k of Object.keys(e)) assert.ok(ENC.includes(k), `Encounter.${k}`);
  assert.equal(SNAPSHOT_FORMAT, 2);
});

test('Splins and a walk-out survive a reload (P2-20)', () => {
  const s = playedShift();
  s.changeSplins(-1, 'case', s.results[0].enc);
  const back = reload(s);
  assert.deepEqual([back.shift.splins, back.shift.maxSplins, back.shift.splinsOn, back.shift.walkedOut], [s.splins, s.maxSplins, true, null]);
  assert.equal(back.shift.splinLog[0].enc, back.shift.results[0].enc);
  s.changeSplins(-5, 'left', s.encounters[1]);
  assert.ok(s.walkedOut && !s.current);
  const out = reload(s);
  assert.deepEqual(out.shift.walkedOut, s.walkedOut);
  assert.ok(out.shift.done);
  assert.deepEqual(dump(out.shift), dump(s));
  // a format 1 snapshot (before Splins) is dropped
  const old = json(snapshotShift(playedShift()));
  old.format = 1;
  delete old.splins; delete old.splinLog;
  assert.equal(restoreShift(old), null);
});

test('a shift saved under the old rules (4 PICU patients, at least 3 Splins) still loads as saved (P2-26)', () => {
  const picu = UNITS.find((u) => u.type === 'picu');
  const s = new Shift({ unit: picu, specialty: 'picu', seed: 3 });
  s.encounters = s.encounters.slice(0, 4);
  s.maxSplins = 3; s.splins = 3; // max(3, round(4 × 3/5)) before this change
  const back = reload(s);
  assert.ok(back);
  assert.deepEqual([back.shift.encounters.length, back.shift.maxSplins, back.shift.splins], [4, 3, 3]);
});

test('a worsened patient comes back worsened, with the same option order', () => {
  let s;
  for (let seed = 0; seed < 500 && !s; seed++) {
    for (const spec of ['internal-medicine', 'pediatrics']) {
      const t = new Shift({ unit: UPA, specialty: spec, seed, events: false });
      if (t.encounters.some((e) => e.base.deterioration)) { s = t; break; }
    }
  }
  assert.ok(s, 'a shift with a deterioration path');
  for (let i = 0; i < 160 && !s.encounters.some((e) => e.deterioratedAt != null); i++) s.tick(10_000);
  const worse = s.encounters.find((e) => e.deterioratedAt != null);
  assert.ok(worse);
  const { shift: back } = reload(s);
  const again = back.encounters[s.encounters.indexOf(worse)];
  assert.notEqual(again.c, again.base);
  assert.equal(again.c.triage.priority, worse.c.triage.priority);
  assert.deepEqual(again.dxOptions.map((o) => o.id), worse.dxOptions.map((o) => o.id));
  assert.deepEqual(dump(back), dump(s));
});

test('a UBS order keeps its deferred result, and brought tests come from the case', () => {
  const s = new Shift({ unit: UBS, specialty: 'internal-medicine', seed: 3, events: false });
  const e = s.queue()[0];
  s.call(e);
  s.recordHypothesis(firstOption(e));
  const lab = labOf(e);
  s.requestExam(lab);
  const { shift: back } = reload(s);
  const rec = back.current.requested.get(lab);
  assert.equal(rec.result, DEFERRED_RESULT);
  assert.equal(rec.deferred, true);
  assert.deepEqual(dump(back), dump(s));
  const brought = CASES.find((c) => Object.values(c.exams || {}).some((x) => x.brought));
  const b = new Encounter(brought, 'upa');
  b.arrivedAt = 0;
  const t = new Shift({ unit: UPA, specialty: 'internal-medicine', seed: 1, events: false });
  t.encounters = [b];
  assert.deepEqual(dump(reload(t).shift), dump(t));
});

test('a snapshot that cannot be trusted is dropped', () => {
  const good = json(snapshotShift(playedShift()));
  assert.ok(restoreShift(good));
  const cur = good.current;
  const bad = {
    'not an object': () => null,
    'unknown format': (x) => { x.format = SNAPSHOT_FORMAT + 1; },
    'unknown unit': (x) => { x.unit = 'nowhere'; },
    'unknown specialty': (x) => { x.specialty = 'astrology'; },
    'unknown case': (x) => { x.encounters[0].case = 'gone-case'; },
    'no encounters': (x) => { x.encounters = []; },
    'unknown question': (x) => { x.encounters[cur].asked.push('nope'); },
    'unknown exam item': (x) => { x.encounters[cur].examined.push('nope'); },
    'unknown test': (x) => { x.encounters[cur].requested.push({ id: 'nope', requestedAt: 0, readyAt: 1, delayedFrom: null, delayedBy: null, deferred: false }); },
    'a test twice': (x) => { const r = x.encounters.find((e) => e.requested.length).requested; r.push({ ...r[0] }); },
    'unknown option': (x) => { x.encounters[0].dxOptions[0] = 'nope'; },
    'an option missing': (x) => { x.encounters[0].cdOptions.pop(); },
    'unknown status': (x) => { x.encounters[0].status = 'teleported'; },
    'room patient not in the room': (x) => { x.encounters[cur].status = 'waiting'; },
    'index out of range': (x) => { x.current = 99; },
    'result of a patient not done': (x) => { x.results[0].enc = cur; },
    'stars out of range': (x) => { x.results[0].result.stars = 4; },
    'clock as text': (x) => { x.clock = '10'; },
    'clock not finite': (x) => { x.clock = 1e400; },
    'random state not an integer': (x) => { x.rnd.wait = 0.5; },
    'unknown event': (x) => { x.pendingEvents.push({ id: 'alien_landing', at: 1, fired: false }); },
    'complaint without its patient': (x) => { x.effects.find((f) => f.id === 'companion_complaint').enc = null; },
    'huge list': (x) => { x.messages = Array(10_000).fill('x'); },
    'long text': (x) => { x.messages.push('x'.repeat(10_000)); },
    'unknown log entry': (x) => { x.encounters[cur].log.push({ kind: 'z', id: 'x' }); },
    'choice not an option': (x) => { x.view = { tab: 'decision', decision: { dx: 'nope', cd: null, hx: null } }; },
    'Splins past the maximum': (x) => { x.splins.left = x.splins.max + 1; },
    'no Splins but no walk-out': (x) => { x.splins.left = 0; },
    'a walk-out with Splins left': (x) => { x.splins.walkedOut = { at: 10 }; },
    'Splins missing': (x) => { delete x.splins; },
    'unknown Splin reason': (x) => { x.splinLog.push({ delta: -1, reason: 'luck', at: 1, enc: 0 }); },
    'odd tab name': (x) => { x.view = { tab: '<script>', decision: { dx: null, cd: null, hx: null } }; },
  };
  for (const [name, edit] of Object.entries(bad)) {
    const x = structuredClone(good);
    const out = edit(x);
    assert.equal(restoreShift(out === null ? null : x), null, name);
  }
  for (const v of [undefined, 1, 'x', [], {}]) assert.equal(restoreShift(v), null);
});
