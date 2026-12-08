// Random patient names (PLT-229): src/game/names.js, the shift's draw, the shift save and the history.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CASES } from '../src/data/cases/index.js';
import { GIVEN_NAMES, SURNAMES, KNOWN_PEOPLE } from '../src/data/names.js';
import { UNITS, SPECIALTIES } from '../src/data/catalog.js';
import { ageGroup, writtenName, drawName, namedCase, validDraw, nameFor, MAX_NAME } from '../src/game/names.js';
import { Shift, mulberry32 } from '../src/game/shift.js';
import { Encounter } from '../src/game/encounter.js';
import { worsenedCase } from '../src/game/deterioration.js';
import { snapshotShift, restoreShift } from '../src/game/shift-save.js';
import { fromStored, recordShift, applyShift, historyCaseData } from '../src/game/progress.js';

const fresh = () => fromStored(null);

const byId = new Map(CASES.map((c) => [c.id, c]));
const json = (x) => JSON.parse(JSON.stringify(x));
const UPA = UNITS.find((u) => u.type === 'upa');
const first = (n) => n.split(' ')[0];
const allText = (c) => JSON.stringify({ ...c, patient: null, references: null });
const has = (text, word) => new RegExp(`(?<!\\p{L})${word}(?!\\p{L})`, 'u').test(text);
const draw = (c, seed = 1) => drawName(c, mulberry32(seed), new Set());

test('age groups read every age format the cases use', () => {
  assert.equal(ageGroup('6 dias'), 'child');
  assert.equal(ageGroup('6 semanas'), 'child');
  assert.equal(ageGroup('10 meses'), 'child');
  assert.equal(ageGroup('1 ano e 6 meses'), 'child');
  assert.equal(ageGroup('17 anos'), 'child');
  assert.equal(ageGroup('18 anos'), 'adult');
  assert.equal(ageGroup('49 anos'), 'adult');
  assert.equal(ageGroup('50 anos'), 'older');
  for (const c of CASES) assert.ok(['child', 'adult', 'older'].includes(ageGroup(c.patient.age)), c.id);
});

test('the pools: two sexes, three groups, enough names each, letters only, no repeats', () => {
  for (const sex of ['M', 'F']) {
    for (const g of ['child', 'adult', 'older']) {
      const list = GIVEN_NAMES[sex][g];
      assert.ok(list.length >= 25, `${sex} ${g}`);
      assert.equal(new Set(list).size, list.length, `${sex} ${g} repeats`);
      for (const n of list) assert.match(n, /^\p{Lu}\p{Ll}+(?: \p{L}+)*$/u, n);
    }
  }
  assert.equal(new Set(SURNAMES).size, SURNAMES.length);
});

test('every case draws a name of its sex and age group, capped in length', () => {
  for (const c of CASES) {
    for (let seed = 1; seed <= 40; seed++) {
      const d = draw(c, seed);
      assert.ok(d && validDraw(c, d), c.id);
      const name = nameFor(c, d);
      assert.ok(name.length <= MAX_NAME, name);
      if (writtenName(c).kind === 'rn') {
        assert.ok(GIVEN_NAMES.F.adult.includes(d.mother), c.id);
        assert.ok(d.child === null || GIVEN_NAMES[c.patient.sex].child.includes(d.child), c.id);
      } else {
        assert.ok(GIVEN_NAMES[c.patient.sex][ageGroup(c.patient.age)].includes(d.given), `${c.id} ${d.given}`);
        assert.ok(d.surname.split(' ').every((s) => SURNAMES.includes(s)), d.surname);
        assert.ok(!KNOWN_PEOPLE.includes(`${d.given} ${d.surname.split(' ')[0]}`), name);
      }
    }
  }
});

test('a well-known person\'s name is never drawn, and every listed pair is one the pools can make', () => {
  for (const pair of KNOWN_PEOPLE) {
    const [given, surname] = [pair.slice(0, pair.lastIndexOf(' ')), pair.slice(pair.lastIndexOf(' ') + 1)];
    assert.ok(Object.values(GIVEN_NAMES).some((g) => Object.values(g).some((l) => l.includes(given))), pair);
    assert.ok(SURNAMES.includes(surname), pair);
  }
  // a stream of zeros picks the first adult man's name, Thiago, and then the first surname, Silva: a known pair
  const c = byId.get('im-pulmonary-tb-suspect');
  assert.equal(GIVEN_NAMES.M.adult[0], 'Thiago');
  assert.equal(SURNAMES[0], 'Silva');
  const d = drawName(c, () => 0, new Set());
  assert.equal(d.given, 'Thiago');
  assert.notEqual(d.surname.split(' ')[0], 'Silva');
});

test('a drawn given name never matches a companion or a name the case text already uses', () => {
  for (const c of CASES) {
    const w = writtenName(c);
    const own = new Set((w.kind === 'rn' ? [w.mother, w.child ?? ''] : [w.name]).join(' ').split(' '));
    const text = allText(c) + (w.kind === 'rn' ? '' : c.patient.companion?.name ?? '');
    for (let seed = 1; seed <= 40; seed++) {
      const d = draw(c, seed);
      const words = (w.kind === 'rn' ? [d.mother, d.child ?? ''] : [d.given]).join(' ').split(' ').filter((x) => /^\p{Lu}/u.test(x)); // not "do" in "Maria do Carmo"
      for (const x of words) assert.ok(own.has(x) || !has(text, x), `${c.id}: ${x}`);
    }
  }
  // the classmate "Davi" in the strep case and the hand-off's "Dra. Yasmin" are never drawn for those patients
  for (let seed = 1; seed <= 200; seed++) {
    assert.notEqual(draw(byId.get('peds-strep-pharyngitis'), seed).given, 'Davi');
    assert.notEqual(draw(byId.get('picu-organophosphate-carbamate-poisoning'), seed).given, 'Yasmin');
  }
});

test('the text names the drawn patient, whole words only, and the line stays the patient\'s', () => {
  const c = byId.get('peds-strep-pharyngitis');
  const n = namedCase(c, { given: 'Benício', surname: 'Souza' });
  assert.equal(n.patient.name, 'Benício Souza');
  const line = n.questions.find((q) => q.id === 'contato');
  assert.equal(line.a, '(Benício) O Davi faltou a semana toda com dor de garganta.');
  const sp = new Encounter(n, 'upa').speakerFor(line.a);
  assert.equal(sp.role, 'patient');
  assert.equal(sp.text, 'O Davi faltou a semana toda com dor de garganta.');

  // a two-word given name ("Ana Clara") is swapped whole, also in the worsened case's answers
  const asthma = namedCase(byId.get('peds-asthma'), { given: 'Ana Luiza', surname: 'Lima' });
  assert.equal(asthma.questions.find((q) => q.id === 'fala').a, '(Ana Luiza) Tá… difícil… falar muito.');
  const worse = worsenedCase(asthma);
  assert.match(worse.questions.find((q) => q.id === 'fala').a, /^\(Ana Luiza, entre uma respiração/);
  assert.ok(!allText(asthma).includes('Clara'));

  // "Pedro" for Pedro Henrique: the question and the teaching text; accents are whole words too
  const ped = namedCase(byId.get('peds-minor-head-trauma-pecarn'), { given: 'Benício', surname: 'Araújo' });
  assert.equal(ped.questions.find((q) => q.id === 'cefaleia').q, 'Benício, sua cabeça está doendo? Onde?');
  assert.match(ped.teaching, /Benício preenche os seis/);
  assert.ok(!has(allText(ped), 'Pedro'));

  // references never change
  for (const c2 of CASES) assert.deepEqual(namedCase(c2, draw(c2)).references, c2.references, c2.id);
  // other people's names stay: the PICU hand-off of another case keeps "Dra. Yasmin"
  const op = byId.get('picu-organophosphate-carbamate-poisoning');
  assert.match(JSON.stringify(namedCase(op, draw(op))), /Dra\. Yasmin/);
});

test('a newborn keeps the "RN de <mother> (<child>)" notation, with the companion renamed', () => {
  const c = byId.get('picu-ductal-dependent-chd');
  assert.deepEqual(writtenName(c), { kind: 'rn', mother: 'Jaqueline', child: 'Arthur' });
  const n = namedCase(c, { mother: 'Ana Paula', child: 'Gael' });
  assert.equal(n.patient.name, 'RN de Ana Paula (Gael)');
  assert.equal(n.patient.companion.name, 'Ana Paula (mãe)');
  assert.ok(!allText(n).includes('Jaqueline'));
  assert.equal(namedCase(c, { mother: 'Bruna', child: null }).patient.name, 'RN de Bruna');
  // over many draws, both forms appear
  const names = new Set(Array.from({ length: 60 }, (_, i) => nameFor(c, draw(c, i + 1))));
  assert.ok([...names].some((x) => /^RN de [\p{L} ]+ \([\p{L} ]+\)$/u.test(x)));
  assert.ok([...names].some((x) => /^RN de [\p{L} ]+$/u.test(x)));
  // a child's name the text uses is never left out
  const named = { ...c, opening: '(mãe) O Arthur nasceu tão bem.' };
  assert.equal(validDraw(named, { mother: 'Bruna', child: null }), false);
  for (let seed = 1; seed <= 40; seed++) assert.ok(draw(named, seed).child, `seed ${seed}`);
});

test('malformed draws keep the case as written', () => {
  const c = byId.get('im-cystitis');
  for (const bad of [null, 'Ana', [], { given: 'Ana' }, { given: 'Ana<b>', surname: 'Lima' }, { given: 'A'.repeat(41), surname: 'Lima' }, { mother: 'Ana', child: null }]) {
    assert.equal(namedCase(c, bad), c, JSON.stringify(bad));
  }
  assert.equal(validDraw(byId.get('picu-ductal-dependent-chd'), { given: 'Ana', surname: 'Lima' }), false);
});

test('a shift: one draw per patient, no shared first names, the same seed the same names, nothing else changed', () => {
  for (const specialty of Object.keys(SPECIALTIES)) {
    const unit = UNITS.find((u) => CASES.some((c) => c.specialty === specialty && c.settings.includes(u.type)));
    for (let seed = 1; seed <= 60; seed++) {
      const s = new Shift({ unit, specialty, seed });
      const firsts = s.encounters.map((e) => first(e.c.patient.name.replace(/^RN de /, '')));
      const companions = s.encounters.flatMap((e) => (e.c.patient.companion ? [first(e.c.patient.companion.name)] : []));
      assert.equal(new Set(firsts).size, firsts.length, `${specialty} ${seed}: ${firsts}`);
      for (const e of s.encounters) {
        assert.ok(e.names, e.base.id);
        assert.equal(e.c, e.base);
        assert.equal(e.c.patient.name, nameFor(byId.get(e.base.id), e.names));
      }
      for (const f of firsts) assert.ok(!companions.includes(f) || s.encounters.some((e) => e.c.patient.name.startsWith(`RN de ${f}`)), `${seed}: ${f}`);
      const again = new Shift({ unit, specialty, seed });
      assert.deepEqual(again.encounters.map((e) => e.names), s.encounters.map((e) => e.names));
    }
  }
  // the name stream is separate: for seed 5, the cases, arrivals and option order are the ones the game drew before
  // names existed (taken from the code before PLT-229)
  const s = new Shift({ unit: UPA, specialty: 'internal-medicine', seed: 5 });
  assert.deepEqual(s.encounters.slice(0, 3).map((e) => [e.base.id, e.arrivedAt, e.dxOptions.map((o) => o.id)]), [
    ['im-cystitis', 0, ['pielo', 'uretrite', 'litiase', 'vaginite', 'cistite']],
    ['im-leptospirosis-warning-signs', 29, ['hepatite', 'lepto_precoce', 'lepto_grave', 'pac', 'dengue_c']],
    ['im-dengue-warning-signs', 67, ['dengue_c', 'gea', 'dengue_b', 'lepto', 'dengue_d']],
  ]);
  assert.deepEqual(s.encounters[0].cdOptions.map((o) => o.id), ['ceftri', 'antifungico', 'esperar_uro', 'curto', 'cipro14']);
  // different seeds give different names to a case most of the time
  const names = new Set(Array.from({ length: 20 }, (_, i) => new Shift({ unit: UPA, specialty: 'internal-medicine', caseIds: ['im-cystitis'], seed: i + 1 }).encounters[0].c.patient.name));
  assert.ok(names.size > 10, [...names].join(', '));
});

test('a worsened patient keeps the drawn name', () => {
  const s = new Shift({ unit: UPA, specialty: 'pediatrics', caseIds: ['peds-asthma'], seed: 3 });
  const e = s.encounters[0];
  const name = e.c.patient.name;
  assert.ok(e.deteriorate(10));
  assert.equal(e.c.patient.name, name);
  assert.ok(e.c.questions.find((q) => q.id === 'fala').a.startsWith(`(${e.names.given}, entre`));
  assert.ok(e.base.deterioration.teaching === byId.get('peds-asthma').deterioration.teaching || !e.base.deterioration.teaching.includes('Ana Clara'));
});

test('a resumed shift keeps its names; a snapshot from before keeps the case names', () => {
  const s = new Shift({ unit: UPA, specialty: 'internal-medicine', seed: 9 });
  const snap = json(snapshotShift(s, null));
  const back = restoreShift(json(snap)).shift;
  assert.deepEqual(back.encounters.map((e) => e.c.patient.name), s.encounters.map((e) => e.c.patient.name));
  assert.deepEqual(back.encounters.map((e) => e.names), s.encounters.map((e) => e.names));
  for (const x of snap.encounters) delete x.names;
  const old = restoreShift(snap).shift;
  assert.deepEqual(old.encounters.map((e) => e.c.patient.name), s.encounters.map((e) => byId.get(e.base.id).patient.name));
  assert.ok(old.encounters.every((e) => e.names === null));
  // a malformed name drops the snapshot, as any other bad field does
  const bad = json(snapshotShift(s, null));
  bad.encounters[0].names = { given: '<script>', surname: 'Lima' };
  assert.equal(restoreShift(bad), null);
});

test('the history shows the names drawn in that shift; older entries show the case names', () => {
  const state = fresh();
  const s = new Shift({ unit: UPA, specialty: 'internal-medicine', seed: 4 });
  const enc = s.encounters[0];
  s.results.push({ enc, result: { points: 100, stars: 2, chosen: { dx: enc.c.diagnosis.options[0].id, cd: enc.c.conduct.options[0].id }, dxOk: true, cdOk: false, harmful: false, unnecessaryCount: 0 } });
  enc.status = 'done';
  const e = recordShift(state, s, applyShift(state, s));
  assert.deepEqual(e.cases[0].nm, enc.names);
  const loaded = fromStored(JSON.stringify(state));
  assert.deepEqual(loaded.history[0].cases[0].nm, enc.names);
  assert.equal(historyCaseData(loaded.history[0].cases[0]).patient.name, enc.c.patient.name);
  // an entry from before, or one with a malformed name, shows the case's own name
  const old = { ...loaded.history[0].cases[0] };
  delete old.nm;
  assert.equal(historyCaseData(old).patient.name, byId.get(old.id).patient.name);
  // extra keys in a saved name are not kept
  const extra = json(state);
  extra.history[0].cases[0].nm = { ...enc.names, junk: 'x'.repeat(100) };
  assert.deepEqual(fromStored(JSON.stringify(extra)).history[0].cases[0].nm, enc.names);
  const raw = json(state);
  raw.history[0].cases[0].nm = { given: 42 };
  const fixed = fromStored(JSON.stringify(raw));
  assert.equal(fixed.history[0].cases.length, 1);
  assert.equal(fixed.history[0].cases[0].nm, undefined);
});
