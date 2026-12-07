// Unit tests for difficulty by career title (PLT-35): src/game/difficulty.js and where the engine applies it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TIERS, tierFor, hintFor, preceptorOn, preceptorReview, tierChange, budgetText } from '../src/game/difficulty.js';
import { LEVELS, fromStored, SAVE_VERSION } from '../src/game/progress.js';
import { Shift } from '../src/game/shift.js';
import { Encounter, consultTarget, actionTarget, focusedMinutes } from '../src/game/encounter.js';
import { snapshotShift, restoreShift } from '../src/game/shift-save.js';
import { consultBar } from '../src/game/timebars.js';
import { UNITS } from '../src/data/catalog.js';
import { CASES } from '../src/data/cases/index.js';
import { correctId } from '../src/game/answers.js';

const UPA = UNITS.find((u) => u.type === 'upa');
const json = (x) => JSON.parse(JSON.stringify(x));

test('the title decides the tier: Acadêmico(a)/Interno(a) supervised, R1–R5 resident, Assistente and up attending', () => {
  const byTitle = Object.fromEntries(LEVELS.map((l, i) => [l.title, tierFor(i + 1).id]));
  assert.deepEqual(byTitle, {
    'Acadêmico(a)': 'supervised', 'Interno(a)': 'supervised',
    'Residente R1': 'resident', 'Residente R2': 'resident', 'Residente R3': 'resident', 'Residente R4': 'resident', 'Residente R5': 'resident',
    Assistente: 'attending', 'Preceptor(a)': 'attending', 'Professor(a)': 'attending',
  });
});

test('hints: supervised sees every step, a resident only board steps, an attending none', () => {
  const chart = ['tab:triage', 'tab:history', 'tab:physical', 'tab:tests', 'reassess', 'hypothesis', 'decide', 'finish', 'send-wait', 'wait-here'];
  const board = ['call', 'wait-next', 'end-shift', 'attend', 'later', 'continue', 'summary-menu', 'feedback-next', 'finish-confirm', 'event-ok'];
  for (const s of [...chart, ...board]) assert.equal(hintFor(s, TIERS.supervised), s);
  for (const s of chart) assert.equal(hintFor(s, TIERS.resident), null, s);
  for (const s of board) assert.equal(hintFor(s, TIERS.resident), s);
  for (const s of [...chart, ...board]) assert.equal(hintFor(s, TIERS.attending), null);
  // no tier (an old saved shift before its tier is filled in) keeps every step
  assert.equal(hintFor('decide', null), 'decide');
});

test('preceptor review: on by default when supervised, off by default as a resident, never as an attending', () => {
  assert.equal(preceptorOn(TIERS.supervised, undefined), true);
  assert.equal(preceptorOn(TIERS.supervised, false), false);
  assert.equal(preceptorOn(TIERS.resident, undefined), false);
  assert.equal(preceptorOn(TIERS.resident, true), true);
  assert.equal(preceptorOn(TIERS.attending, true), false);
  assert.equal(preceptorReview({ on: true, harmful: true, stopped: false }), 'stop');
  assert.equal(preceptorReview({ on: true, harmful: true, stopped: true }), 'warned');
  assert.equal(preceptorReview({ on: true, harmful: false, stopped: false }), 'signed');
  assert.equal(preceptorReview({ on: false, harmful: true, stopped: false }), null);
});

test('the consultation target widens 25% when supervised and tightens 15% as an attending', () => {
  const c = CASES.find((x) => x.triage.priority === 'yellow');
  const base = consultTarget(c);
  assert.equal(consultTarget(c, TIERS.supervised.budget), Math.round(base * 1.25));
  assert.equal(consultTarget(c, TIERS.resident.budget), base);
  assert.equal(consultTarget(c, TIERS.attending.budget), Math.round(base * 0.85));
  assert.equal(budgetText(TIERS.supervised), '25% mais tempo de consulta');
  assert.equal(budgetText(TIERS.attending), '15% menos tempo de consulta');
});

test('every case\'s key items still fit the attending target', () => {
  for (const c of CASES) assert.ok(focusedMinutes(c) <= consultTarget(c, TIERS.attending.budget), c.id);
});

test('a shift fixes its tier on every encounter; overtime is graded against the tier\'s target', () => {
  const minutes = (tier) => {
    const s = new Shift({ unit: UPA, specialty: 'internal-medicine', seed: 3, events: false, tier });
    const e = s.encounters[0];
    assert.equal(e.budgetScale, TIERS[tier].budget);
    e.minutesSpent = consultTarget(e.c) + 4; // 4 minutes over the plain target
    const r = e.score({ diagnosisId: correctId(e.c.diagnosis), conductId: correctId(e.c.conduct), now: 0 });
    return { r, e };
  };
  const sup = minutes('supervised'), res = minutes('resident'), att = minutes('attending');
  assert.equal(sup.r.consultTarget, consultTarget(sup.e.c, 1.25));
  assert.ok(!sup.r.lines.some((l) => l.label.startsWith('Consulta acima')), 'supervised: still inside the wider target');
  assert.ok(res.r.points > att.r.points, 'attending loses more for the same time');
  assert.ok(sup.r.points > res.r.points);
  // the time bar reads the same target
  assert.equal(consultBar(att.e).over, true);
});

test('time-critical windows never change with the tier', () => {
  const c = CASES.find((x) => x.timeCritical);
  for (const id of Object.keys(TIERS)) {
    const e = new Encounter(c, 'upa');
    e.budgetScale = TIERS[id].budget;
    e.minutesSpent = c.timeCritical.minutes + 1;
    const r = e.score({ diagnosisId: correctId(c.diagnosis), conductId: correctId(c.conduct), now: 0 });
    assert.equal(r.timeCriticalOk, false, id);
  }
});

test('the preceptor\'s stop is noted in the score at no cost', () => {
  const c = CASES.find((x) => x.conduct.options.some((o) => o.harmful));
  // the player confirms the harmful management after the stop: the same points as without the stop
  const harmful = c.conduct.options.find((o) => o.harmful).id;
  const play = (stopped) => {
    const e = new Encounter(c, 'upa');
    e.preceptorStopped = stopped;
    return e.score({ diagnosisId: correctId(c.diagnosis), conductId: harmful, now: 0 });
  };
  const a = play(false), b = play(true);
  assert.equal(a.points, b.points);
  assert.equal(b.preceptorStopped, true);
  assert.equal(b.harmful, true);
  assert.ok(b.lines.some((l) => l.label === 'Preceptoria barrou conduta danosa' && l.v === 0));
});

test('the tier and the preceptor\'s stop survive a reload; an older snapshot restores without a tier', () => {
  const s = new Shift({ unit: UPA, specialty: 'internal-medicine', seed: 5, tier: 'attending' });
  s.encounters[0].preceptorStopped = true;
  const back = restoreShift(json(snapshotShift(s)));
  assert.equal(back.shift.tier, TIERS.attending);
  assert.ok(back.shift.encounters.every((e) => e.budgetScale === 0.85));
  assert.equal(back.shift.encounters[0].preceptorStopped, true);
  const old = json(snapshotShift(s));
  delete old.tier;
  for (const e of old.encounters) delete e.preceptorStopped;
  const was = restoreShift(old);
  assert.equal(was.shift.tier, null);
  assert.ok(was.shift.encounters.every((e) => e.budgetScale === 1 && e.preceptorStopped === false));
  const bad = json(snapshotShift(s));
  bad.tier = 'chief';
  assert.equal(restoreShift(bad), null);
});

test('the preceptor setting is saved; a wrong type drops the settings', () => {
  const st = (settings) => fromStored(JSON.stringify({ version: SAVE_VERSION, xp: 0, settings })).settings;
  assert.equal(st({ muted: false, preceptor: false }).preceptor, false);
  assert.equal(Object.hasOwn(st({ muted: false }), 'preceptor'), false);
  assert.equal(Object.hasOwn(st({ muted: false, preceptor: 'yes' }), 'preceptor'), false);
});

test('a level-up names what changes only when the tier changes', () => {
  assert.deepEqual(tierChange(TIERS.resident, TIERS.resident), []);
  const up = tierChange(TIERS.supervised, TIERS.resident);
  assert.ok(up.some((l) => l.startsWith('Tempo de consulta: 25% mais tempo de consulta → tempo de consulta padrão')));
  assert.equal(up.length, 3);
});
