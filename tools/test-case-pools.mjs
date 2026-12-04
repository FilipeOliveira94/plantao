// Unit test for the case pools (PLT-192): a first shift in every unit has a full set of patients.
// A player with no completed cases sees only `new` cases (follow-ups wait for a completed case, src/game/shift.js),
// so each unit and specialty it offers needs at least PATIENTS_PER_SHIFT of them.
// Usage: node --test tools/test-case-pools.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Shift, PATIENTS_PER_SHIFT } from '../src/game/shift.js';
import { casesFor } from '../src/data/cases/index.js';
import { UNITS } from '../src/data/catalog.js';

const pairs = UNITS.flatMap((unit) => unit.specialties.map((specialty) => ({ unit, specialty })));

for (const { unit, specialty } of pairs) {
  const n = PATIENTS_PER_SHIFT[unit.type] ?? PATIENTS_PER_SHIFT.default;

  test(`${unit.id} · ${specialty}: at least ${n} new cases`, () => {
    const eligible = casesFor(specialty, unit.type).filter((c) => c.type !== 'follow_up');
    assert.ok(eligible.length >= n, `${eligible.length} new case(s): ${eligible.map((c) => c.id).join(', ')}`);
  });

  test(`${unit.id} · ${specialty}: a first shift has ${n} patients and no follow-up`, () => {
    for (let seed = 1; seed <= 20; seed++) {
      const s = new Shift({ unit, specialty, seed, completedCases: {}, events: false });
      assert.equal(s.encounters.length, n, `seed ${seed}`);
      assert.ok(s.encounters.every((e) => e.c.type !== 'follow_up'), `seed ${seed}: a follow-up on a first shift`);
    }
  });
}
