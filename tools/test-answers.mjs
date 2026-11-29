// Unit tests for the answer helpers (P0-05): each option's kind is the only record of the answer, and scoring
// reads it through src/game/answers.js.
// Usage: node --test tools/test-answers.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { correctId, correctOption, acceptableIds } from '../src/game/answers.js';
import { Encounter, dxMatch, DX_POINTS } from '../src/game/encounter.js';
import { CASES } from '../src/data/cases/index.js';

const dxBlock = () => ({
  options: [
    { id: 'a', label: 'A', kind: 'plausible' },
    { id: 'b', label: 'B', kind: 'correct' },
    { id: 'c', label: 'C', kind: 'acceptable' },
    { id: 'd', label: 'D', kind: 'clearly-wrong' },
  ],
});
const cdBlock = () => ({
  options: [
    { id: 'x', label: 'X', kind: 'clearly-wrong', harmful: true },
    { id: 'y', label: 'Y', kind: 'correct' },
    { id: 'z', label: 'Z', kind: 'plausible' },
  ],
});
const fakeCase = () => ({
  id: 'fake', triage: { priority: 'yellow' }, patient: { name: 'fake', look: {} },
  questions: [], physical: [], exams: {}, diagnosis: dxBlock(), conduct: cdBlock(),
});

test('the helpers read the kinds', () => {
  assert.equal(correctId(dxBlock()), 'b');
  assert.equal(correctOption(dxBlock()).label, 'B');
  assert.deepEqual(acceptableIds(dxBlock()), ['c']);
  assert.deepEqual(acceptableIds(cdBlock()), []);
});

test('dxMatch grades from kinds alone', () => {
  const c = fakeCase();
  assert.equal(c.diagnosis.correct, undefined);
  assert.equal(dxMatch(c, 'b'), 'correct');
  assert.equal(dxMatch(c, 'c'), 'acceptable');
  assert.equal(dxMatch(c, 'a'), 'different');
  assert.equal(dxMatch(c, 'd'), 'different');
});

test('score gives the diagnosis and conduct points from kinds alone', () => {
  const pts = (dx, cd) => {
    const r = new Encounter(fakeCase(), 'hospital').score({ diagnosisId: dx, conductId: cd, now: 0 });
    return Object.fromEntries(r.lines.map((l) => [l.label, l.v]));
  };
  assert.equal(pts('b', 'y')['Diagnóstico correto'], DX_POINTS.correct);
  assert.equal(pts('b', 'y')['Conduta adequada'], 60);
  assert.equal(pts('c', 'z')['Diagnóstico aceitável'], DX_POINTS.acceptable);
  assert.equal(pts('a', 'x')['Conduta potencialmente danosa ao paciente'], -60);
});

test('no case keeps the old correct or acceptable fields', () => {
  for (const c of CASES) for (const x of [c, c.deterioration].filter(Boolean)) for (const k of ['diagnosis', 'conduct']) {
    assert.ok(!('correct' in x[k]) && !('acceptable' in x[k]), `${c.id} ${k}`);
    assert.ok(correctId(x[k]), `${c.id} ${k} has a correct option`);
  }
});
