// Unit tests for the validator rules of deterioration paths (P1-07, tools/deterioration-rules.mjs).
// Usage: node --test tools/test-deterioration-rules.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deteriorationIssues } from './deterioration-rules.mjs';
import { fixtureCase } from './fixtures/deterioration-case.mjs';
import { CASES } from '../src/data/cases/index.js';

/** Issues for the fixture after `edit(case)` changes it. */
const issuesAfter = (edit, priority) => { const c = fixtureCase(priority); edit(c); return deteriorationIssues(c); };
const has = (issues, re) => assert.ok(issues.some((m) => re.test(m)), `expected an issue matching ${re}, got: ${issues.join(' | ') || 'none'}`);

test('the valid fixture and every case without a path pass', () => {
  assert.deepEqual(deteriorationIssues(fixtureCase()), []);
  assert.deepEqual(deteriorationIssues(fixtureCase('yellow')), []);
  for (const c of CASES) if (!c.deterioration) assert.deepEqual(deteriorationIssues(c), [], c.id);
});

test('which cases may worsen: not red, not a follow-up visit', () => {
  has(issuesAfter((c) => { c.triage.priority = 'red'; }), /red/);
  has(issuesAfter((c) => { c.type = 'follow_up'; }), /follow-up/);
});

test('the new priority must be more urgent', () => {
  has(issuesAfter((c) => { c.deterioration.priority = 'orange'; }), /more urgent/);
  has(issuesAfter((c) => { c.deterioration.priority = 'yellow'; }), /more urgent/);
  has(issuesAfter((c) => { c.deterioration.priority = 'purple'; }), /priority/);
});

test('vital signs: the same signs as at triage', () => {
  has(issuesAfter((c) => { delete c.deterioration.vitals.FC; }), /vitals/);
  has(issuesAfter((c) => { c.deterioration.vitals.SpO2 = '90%'; }), /vitals/);
  has(issuesAfter((c) => { c.deterioration.vitals.PA = ''; }), /vitals/);
});

test('texts: a nursing note, teaching and references', () => {
  has(issuesAfter((c) => { delete c.deterioration.note; }), /note/);
  has(issuesAfter((c) => { c.deterioration.teaching = 'curto'; }), /teaching/);
  has(issuesAfter((c) => { c.deterioration.references = []; }), /references/);
  has(issuesAfter((c) => { c.deterioration.opening = ''; }), /opening/);
});

test('overrides name items the case has', () => {
  has(issuesAfter((c) => { c.deterioration.physical.joelho = 'x'; }), /physical.*joelho/);
  has(issuesAfter((c) => { c.deterioration.physical.geral = ''; }), /physical.*geral/);
  has(issuesAfter((c) => { c.deterioration.questions.q9 = 'x'; }), /question.*q9/);
  has(issuesAfter((c) => { c.deterioration.exams.lactate = { result: 'x' }; }), /exam.*lactate/);
  has(issuesAfter((c) => { c.deterioration.exams.cbc = { result: '' }; }), /exam.*cbc/);
  has(issuesAfter((c) => { c.exams.cbc.brought = true; }), /brought/);
  has(issuesAfter((c) => { c.deterioration.vital = {}; }), /unknown field.*vital/);
});

test('reassessment names a physical exam item', () => {
  has(issuesAfter((c) => { delete c.deterioration.reassess; }), /reassess/);
  has(issuesAfter((c) => { c.deterioration.reassess = 'joelho'; }), /reassess/);
});

test('the worsened lists follow the same rules as any list (P1-10 mix, correct present, harmless correct conduct)', () => {
  has(issuesAfter((c) => { c.deterioration.diagnosis.options[1].kind = 'plausible'; }), /diagnosis.*no option has kind correct/);
  has(issuesAfter((c) => { c.deterioration.diagnosis.correct = 'dx_b'; }), /diagnosis.*`correct` field is retired/);
  has(issuesAfter((c) => { c.deterioration.conduct.options = []; }), /conduct.*no options/);
  has(issuesAfter((c) => { c.deterioration.diagnosis.options[2].kind = 'clearly-wrong'; }), /diagnosis.*mix/);
  has(issuesAfter((c) => { delete c.deterioration.conduct.options[3].kind; }), /conduct.*no kind/);
  has(issuesAfter((c) => { c.deterioration.conduct.options[1].harmful = true; }), /harmful/);
  has(issuesAfter((c) => { c.deterioration.diagnosis.acceptable = ['dx_a']; }), /diagnosis.*`acceptable` field is retired/);
});

test('the worsened case still fits its consultation target', () => {
  // every physical item key and long: the focused path no longer fits
  has(issuesAfter((c) => { for (let i = 0; i < 12; i++) c.physical.push({ id: `x${i}`, label: `Item ${i}`, finding: 'Achado.', key: true }); }), /key items/);
});
