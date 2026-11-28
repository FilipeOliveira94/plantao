// Test-only case with a deterioration path (P1-07), used by tools/test-deterioration.mjs,
// tools/test-deterioration-rules.mjs and the E2E test. It is never in CASES and carries no medical content:
// its labels are placeholders, so nothing here is a clinical claim.
export const FIXTURE_ID = 'test-deterioration-fixture';

const options = (prefix, correct) => ['a', 'b', 'c', 'd'].map((x, i) => ({
  id: `${prefix}_${x}`,
  label: `Opção de teste ${prefix.toUpperCase()}-${x.toUpperCase()} com um texto de tamanho parecido`,
  kind: `${prefix}_${x}` === correct ? 'correct' : i < 3 ? 'plausible' : 'clearly-wrong',
}));
// the base correct option is the first plausible one in each list, so the mix stays 2 plausible + 1 clearly wrong
const fix = (list, correct) => {
  const out = list.map((o) => ({ ...o }));
  let plausible = 0;
  for (const o of out) if (o.id !== correct) o.kind = plausible++ < 2 ? 'plausible' : 'clearly-wrong';
  return out;
};

export function fixtureCase(priority = 'orange') {
  return {
    id: FIXTURE_ID,
    specialty: 'internal-medicine',
    type: 'new',
    settings: ['upa', 'hospital'],
    difficulty: 1,
    patient: { name: 'Paciente Teste', age: '40 anos', sex: 'F', look: { skin: '#a8714f', hair: '#1d1410', shirt: '#d9536f', build: 'adult' } },
    triage: { complaint: 'Queixa de teste.', priority, vitals: { PA: '120/80 mmHg', FC: '80 bpm' }, note: 'Nota de teste da triagem.' },
    opening: 'Fala de abertura de teste.',
    questions: [
      { id: 'q1', cat: 'HDA', q: 'Pergunta 1?', a: 'Resposta 1.', key: true },
      { id: 'q2', cat: 'HDA', q: 'Pergunta 2?', a: 'Resposta 2.' },
      { id: 'q3', cat: 'HDA', q: 'Pergunta 3?', a: 'Resposta 3.', requires: 'q1' },
      { id: 'q4', cat: 'Antecedentes', q: 'Pergunta 4?', a: 'Resposta 4.' },
      { id: 'q5', cat: 'Antecedentes', q: 'Pergunta 5?', a: 'Resposta 5.' },
    ],
    physical: [
      { id: 'geral', label: 'Estado geral', finding: 'Achado de teste antes da piora.', key: true },
      { id: 'abdome', label: 'Abdome', finding: 'Abdome de teste.' },
      { id: 'pele', label: 'Pele', finding: 'Pele de teste.' },
    ],
    exams: { cbc: { result: 'Resultado de teste antes da piora.', relevance: 'key' } },
    diagnosis: { correct: 'dx_a', options: options('dx', 'dx_a') },
    conduct: { correct: 'cd_a', options: options('cd', 'cd_a') },
    teaching: 'Texto de ensino de teste, longo o bastante para passar na regra de tamanho mínimo do validador de casos.',
    references: ['Referência de teste A.'],
    deterioration: {
      priority: 'red',
      vitals: { PA: '80/50 mmHg', FC: '130 bpm' },
      note: 'Reavaliação de teste da enfermagem.',
      opening: 'Fala de abertura de teste depois da piora.',
      questions: { q2: 'Resposta 2 depois da piora.' },
      physical: { geral: 'Achado de teste depois da piora.', pele: 'Pele de teste depois da piora.' },
      exams: { cbc: { result: 'Resultado de teste depois da piora.' } },
      reassess: 'pele',
      diagnosis: { correct: 'dx_b', options: fix(options('dx', 'dx_b'), 'dx_b') },
      conduct: { correct: 'cd_b', options: fix(options('cd', 'cd_b'), 'cd_b') },
      teaching: 'Texto de ensino de teste da piora, longo o bastante para passar na regra de tamanho mínimo do validador.',
      references: ['Referência de teste A.', 'Referência de teste B.'],
    },
  };
}
