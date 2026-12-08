// Unit tests for the shift history (P3-20): what a finished shift records, the cap, and the save size it allows.
// Usage: node --test tools/test-history.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fromStored, exportSave, encodeCode, parseImport, applyShift, recordShift, historyCaseData, HISTORY_MAX, MAX_SHIFT_CASES, MAX_IMPORT_BYTES, BADGES } from '../src/game/progress.js';
import { Shift, PATIENTS_PER_SHIFT } from '../src/game/shift.js';
import { UNITS } from '../src/data/catalog.js';
import { CASES } from '../src/data/cases/index.js';

const UPA = UNITS.find((u) => u.type === 'upa');
const fresh = () => fromStored(null);

// a UPA shift where the first `done` patients finished with `result` (chosen options included) and the rest wait
function played(done, result) {
  const s = new Shift({ unit: UPA, specialty: 'internal-medicine', seed: 7, events: false, splins: false });
  for (const e of s.encounters.slice(0, done)) {
    s.call(e);
    s.finish(e, { ...result, chosen: { dx: e.c.diagnosis.options[0].id, cd: e.c.conduct.options[0].id } });
  }
  return s;
}
const RIGHT = { points: 240, stars: 3, harmful: false, dxOk: true, cdOk: true, unnecessaryCount: 1 };

test('a finished shift records its summary and each case with the options chosen', () => {
  const state = fresh();
  const s = played(3, RIGHT);
  const closing = applyShift(state, s);
  const e = recordShift(state, s, closing, new Date('2026-11-30T12:00:00Z'));
  assert.deepEqual(state.history, [e]);
  assert.equal(e.at, '2026-11-30T12:00:00.000Z');
  assert.equal(e.unit, UPA.id);
  assert.equal(e.spec, 'internal-medicine');
  assert.deepEqual([e.seen, e.unseen, e.left, e.out], [3, s.encounters.length - 3, 0, false]);
  assert.equal(e.sat, closing.satisfaction);
  assert.equal(e.bonus, closing.bonus);
  assert.equal(e.xp, 3 * 240 + closing.bonus);
  assert.equal(e.cases.length, 3);
  const enc = s.encounters[0];
  assert.deepEqual(e.cases[0], { id: enc.base.id, dx: enc.c.diagnosis.options[0].id, cd: enc.c.conduct.options[0].id,
    stars: 3, pts: 240, dxOk: true, cdOk: true, harm: false, unn: 1, det: false, nm: enc.names });
});

test('the entry survives a save and load, and an export and import', () => {
  const state = fresh();
  const s = played(2, RIGHT);
  recordShift(state, s, applyShift(state, s));
  const loaded = fromStored(JSON.stringify(state));
  assert.deepEqual(loaded.history, state.history);
  const r = parseImport(exportSave(loaded));
  assert.ok(r.ok, r.error);
  assert.deepEqual(r.state.history, state.history);
});

test('a walk-out is recorded as a finished shift with its flag', () => {
  const state = fresh();
  const s = played(1, RIGHT);
  s.walkedOut = { at: s.clock };
  const e = recordShift(state, s, applyShift(state, s));
  assert.equal(e.out, true);
  assert.equal(e.bonus, 0);
});

test(`the history keeps the newest ${HISTORY_MAX} shifts, newest first`, () => {
  assert.equal(HISTORY_MAX, 50);
  const state = fresh();
  for (let i = 0; i < HISTORY_MAX + 3; i++) {
    const s = played(1, RIGHT);
    recordShift(state, s, applyShift(state, s), new Date(Date.UTC(2026, 0, 1, 0, i)));
  }
  assert.equal(state.history.length, HISTORY_MAX);
  assert.equal(state.history[0].at, new Date(Date.UTC(2026, 0, 1, 0, HISTORY_MAX + 2)).toISOString());
  assert.equal(state.history.at(-1).at, new Date(Date.UTC(2026, 0, 1, 0, 3)).toISOString());
  // a stored history over the cap is not trusted
  const over = { ...state, history: [...state.history, state.history[0]] };
  assert.deepEqual(fromStored(JSON.stringify(over)).history, []);
  assert.equal(parseImport(JSON.stringify({ app: 'plantao', ...over })).ok, false);
});

test('a worst-case full save imports as a file and as a pasted code', () => {
  assert.ok(Math.max(...Object.values(PATIENTS_PER_SHIFT)) <= MAX_SHIFT_CASES, 'a shift has more patients than a history entry keeps');
  const longest = CASES.reduce((a, c) => (c.id.length > a.id.length ? c : a));
  const optLen = (o) => o.id.length;
  const longOpt = (block) => block.options.reduce((a, o) => (optLen(o) > optLen(a) ? o : a)).id;
  const unit = UNITS.reduce((a, u) => (u.id.length > a.id.length ? u : a));
  const hc = { id: longest.id, dx: longOpt(longest.diagnosis), cd: longOpt(longest.conduct), stars: 3, pts: 9999, dxOk: true, cdOk: true, harm: false, unn: 99, det: true };
  const entry = { at: new Date().toISOString(), unit: unit.id, spec: 'internal-medicine', clock: 9999, seen: MAX_SHIFT_CASES, unseen: 20, left: 20, sat: 100, xp: 99999, bonus: 9999, out: false, cases: Array(MAX_SHIFT_CASES).fill(hc) };
  const state = { ...fresh(), xp: 9_999_999, shifts: 9_999_999, doctorName: 'Ç'.repeat(40),
    cases: Object.fromEntries(CASES.map((c) => [c.id, 3])), badges: Object.keys(BADGES), states: UNITS.map((u) => u.uf),
    history: Array(HISTORY_MAX).fill(entry) };
  const text = exportSave(state);
  // the limit applies to the pasted code too, which is base64 of the JSON
  for (const form of [text, encodeCode(text)]) {
    assert.ok(form.length <= MAX_IMPORT_BYTES, `export is ${form.length} chars, over ${MAX_IMPORT_BYTES}`);
    const r = parseImport(form);
    assert.ok(r.ok, r.error);
    assert.equal(r.state.history.length, HISTORY_MAX);
  }
});

test('a history case reads its labels from the worsened case when the patient worsened', () => {
  const base = CASES.find((c) => c.deterioration);
  const hc = { id: base.id, det: false };
  assert.equal(historyCaseData(hc), base);
  const worse = historyCaseData({ ...hc, det: true });
  assert.equal(worse.id, base.id);
  assert.deepEqual(worse.diagnosis, base.deterioration.diagnosis);
  assert.deepEqual(worse.conduct, base.deterioration.conduct);
  // a case with no worsened version falls back to itself
  const plain = CASES.find((c) => !c.deterioration);
  assert.equal(historyCaseData({ id: plain.id, det: true }), plain);
});
