// Unit tests for case scoring (P1-15): key-item points follow the outcome, so a wrong diagnosis and a wrong
// management earn little. The rows are the example table approved in the P1-15 plan.
// Usage: node --test tools/test-score.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Encounter } from '../src/game/encounter.js';

// 5 key items (3 questions, 2 physical items); answers chosen by kind
const fakeCase = (over = {}) => ({
  id: 'fake', triage: { priority: 'yellow' }, patient: { name: 'fake', look: {} },
  questions: ['q1', 'q2', 'q3', 'q4'].map((id) => ({ id, q: id, a: id, key: id !== 'q4' })),
  physical: ['p1', 'p2'].map((id) => ({ id, label: id, finding: id, key: true })),
  exams: {},
  diagnosis: { options: [{ id: 'dx-right', label: 'R', kind: 'correct' }, { id: 'dx-ok', label: 'A', kind: 'acceptable' }, { id: 'dx-wrong', label: 'W', kind: 'plausible' }] },
  conduct: { options: [{ id: 'cd-right', label: 'R', kind: 'correct' }, { id: 'cd-wrong', label: 'W', kind: 'plausible' }, { id: 'cd-harm', label: 'H', kind: 'clearly-wrong', harmful: true }] },
  ...over,
});

// every key item done (or the first `keys` of them), hypothesis recorded and kept as the final diagnosis
function play(dx, cd, { keys = 5, unnecessary = false, c = fakeCase() } = {}) {
  const e = new Encounter(c, 'hospital');
  ['q1', 'q2', 'q3', 'p1', 'p2'].slice(0, keys).forEach((id) => (id[0] === 'q' ? e.ask(id) : e.examine(id)));
  if (unnecessary) e.request('capillary_glucose', 0);
  e.recordHypothesis(dx, 0);
  return e.score({ diagnosisId: dx, conductId: cd, now: 0 });
}

const TABLE = [
  ['all right', 'dx-right', 'cd-right', 240, 3],
  ['acceptable diagnosis, right management', 'dx-ok', 'cd-right', 165, 2],
  ['diagnosis only, management inadequate', 'dx-right', 'cd-wrong', 150, 2],
  ['management only, diagnosis wrong', 'dx-wrong', 'cd-right', 90, 1],
  ['both wrong', 'dx-wrong', 'cd-wrong', 0, 0],
  ['right diagnosis, harmful management', 'dx-right', 'cd-harm', 60, 1],
  ['wrong diagnosis, harmful management', 'dx-wrong', 'cd-harm', 0, 0],
];

for (const [name, dx, cd, points, stars] of TABLE) {
  test(`example table: ${name} → ${points} points, ${stars} stars`, () => {
    const r = play(dx, cd);
    assert.equal(r.points, points);
    assert.equal(r.stars, stars);
  });
}

test('example table: a time-critical case with both wrong, inside the window, earns nothing', () => {
  const c = fakeCase({ timeCritical: { minutes: 60 } });
  const wrong = play('dx-wrong', 'cd-wrong', { c });
  assert.equal(wrong.points, 0);
  assert.equal(wrong.stars, 0);
  assert.equal(wrong.timeCriticalOk, true, 'the decision was inside the window');
  assert.ok(wrong.lines.some((l) => l.v === 0 && /janela crítica, mas conduta inadequada/.test(l.label)));
  // the right management inside the window keeps the +25
  assert.ok(play('dx-right', 'cd-right', { c }).lines.some((l) => l.v === 25 && l.label === 'Decisão dentro da janela crítica'));
  assert.equal(play('dx-right', 'cd-right', { c }).points, 265);
});

test('the key-item line says how much of it the outcome kept', () => {
  const label = (dx, cd) => play(dx, cd).lines.find((l) => l.label.startsWith('Anamnese/exame dirigidos'));
  assert.deepEqual(label('dx-right', 'cd-right'), { v: 60, label: 'Anamnese/exame dirigidos (5/5 itens-chave)' });
  assert.deepEqual(label('dx-right', 'cd-wrong'), { v: 30, label: 'Anamnese/exame dirigidos (5/5 itens-chave; 50% pelo desfecho: conduta inadequada)' });
  assert.deepEqual(label('dx-ok', 'cd-right'), { v: 45, label: 'Anamnese/exame dirigidos (5/5 itens-chave; 75% pelo desfecho: diagnóstico aceitável)' });
  assert.deepEqual(label('dx-wrong', 'cd-wrong'), { v: 0, label: 'Anamnese/exame dirigidos (5/5 itens-chave; 0% pelo desfecho: diagnóstico incorreto, conduta inadequada)' });
  assert.deepEqual(label('dx-right', 'cd-harm'), { v: 0, label: 'Anamnese/exame dirigidos (5/5 itens-chave; 0% pelo desfecho: conduta danosa)' });
});

test('stars near the thresholds: 3 of 5 key items and an unnecessary test', () => {
  // all right: 100 + 20 + 60 + 36 − 10 = 206 of 240 (0.86) → 3 stars
  const right = play('dx-right', 'cd-right', { keys: 3, unnecessary: true });
  assert.equal(right.points, 206);
  assert.equal(right.stars, 3);
  // diagnosis only: 100 + 20 + 18 − 10 = 128 of 240 (0.53) → 1 star, just under the 0.55 line for 2
  const dxOnly = play('dx-right', 'cd-wrong', { keys: 3, unnecessary: true });
  assert.equal(dxOnly.points, 128);
  assert.equal(dxOnly.stars, 1);
  // acceptable + right: 50 + 10 + 60 + 27 − 10 = 137 (0.57) → 2 stars
  const acceptable = play('dx-ok', 'cd-right', { keys: 3, unnecessary: true });
  assert.equal(acceptable.points, 137);
  assert.equal(acceptable.stars, 2);
});
