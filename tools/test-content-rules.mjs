// Unit tests for the content rules check (P0-06): no drug brand names and no ® or ™ in case data.
// Rules 8–12 in docs/MEDICAL-CONTENT.md. Usage: node --test tools/test-content-rules.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BRANDS, contentIssues } from './content-rules.mjs';
import { CASES } from '../src/data/cases/index.js';
import { EXAMS, UNITS } from '../src/data/catalog.js';

test('a brand name is flagged with the path of its field', () => {
  const data = { questions: [{ id: 'q1', a: '(liga para a filha) Ela disse que é “Imosec”… loperamida.' }] };
  assert.deepEqual(contentIssues(data, 'case'), ['case.questions.0.a: brand name "Imosec" (use the DCB generic name, rule 9)']);
});

test('the match ignores case and accents', () => {
  assert.equal(contentIssues({ a: 'Varfarina, MAREVAN' }).length, 1);
  assert.equal(contentIssues({ a: 'tomou um tylenol' }).length, 1);
  assert.equal(contentIssues({ a: 'deu novalgína' }).length, 1);
  assert.equal(contentIssues({ a: 'dois tylenols' }).length, 1); // a plural still counts
});

test('® and ™ are flagged', () => {
  assert.deepEqual(contentIssues({ label: 'Soro X®' }, 'c'), ['c.label: trademark sign "®" (rule 9)']);
  assert.deepEqual(contentIssues({ label: 'Bomba Y™' }, 'c'), ['c.label: trademark sign "™" (rule 9)']);
});

test('DCB names, words that contain a brand and drug nicknames are not flagged', () => {
  const ok = [
    'dipirona, loperamida, varfarina, AAS 100 mg, amoxicilina, salbutamol',
    'atlantus, transplasilar, hidraplexo', // contain lantus, plasil and hidraplex, but not as whole words
    'a bombinha azul, o branquinho, o remédio da pressão, o xarope de criança',
  ];
  for (const a of ok) assert.deepEqual(contentIssues({ a }), [], a);
});

test('the list holds whole words, one entry each', () => {
  assert.ok(BRANDS.length >= 20);
  assert.equal(new Set(BRANDS.map((b) => b.toLowerCase())).size, BRANDS.length);
  for (const b of BRANDS) assert.match(b, /^[A-Za-z][A-Za-z ]+$/);
});

test('every current case, test and unit passes', () => {
  for (const c of CASES) assert.deepEqual(contentIssues(c, c.id), [], c.id);
  assert.deepEqual(contentIssues(EXAMS, 'EXAMS'), []);
  assert.deepEqual(contentIssues(UNITS, 'UNITS'), []);
});
