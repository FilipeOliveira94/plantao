// Unit tests for the career ladder (P3-12): titles, XP curve, unit unlocks and the one-time notice.
// Usage: node --test tools/test-career.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, DISTINCTION_XP, levelOf, distinctionOf, levelTitle, careerTrack, careerChange, fromStored } from '../src/game/progress.js';
import { UNITS } from '../src/data/catalog.js';

test('ten titles from Acadêmico(a) to Professor(a), in order', () => {
  assert.deepEqual(LEVELS.map((l) => l.title), [
    'Acadêmico(a)', 'Interno(a)', 'Residente R1', 'Residente R2', 'Residente R3',
    'Residente R4', 'Residente R5', 'Assistente', 'Preceptor(a)', 'Professor(a)',
  ]);
  assert.equal(levelTitle(1), 'Acadêmico(a)');
  assert.equal(levelTitle(10), 'Professor(a)');
});

test('the XP gaps widen at every level', () => {
  assert.equal(LEVELS[0].xp, 0);
  const gaps = LEVELS.slice(1).map((l, i) => l.xp - LEVELS[i].xp);
  gaps.slice(1).forEach((g, i) => assert.ok(g > gaps[i], `gap ${i + 2} (${g}) must exceed gap ${i + 1} (${gaps[i]})`));
});

test('the level is recomputed from the XP, at and around each threshold', () => {
  LEVELS.forEach((l, i) => {
    assert.equal(levelOf(l.xp).number, i + 1);
    if (i) assert.equal(levelOf(l.xp - 1).number, i);
  });
  const top = levelOf(1_000_000);
  assert.equal(top.number, 10);
  assert.equal(top.progress, 1);
  assert.equal(top.nextXp, null);
});

test('past the top level every DISTINCTION_XP earns a distinction, from the XP alone (PLT-64)', () => {
  const top = LEVELS[LEVELS.length - 1].xp;
  assert.equal(distinctionOf(top - 1), null);
  assert.equal(distinctionOf(0), null);
  assert.deepEqual(distinctionOf(top), { count: 0, progress: 0, xpToNext: DISTINCTION_XP });
  assert.deepEqual(distinctionOf(top + DISTINCTION_XP - 1), { count: 0, progress: (DISTINCTION_XP - 1) / DISTINCTION_XP, xpToNext: 1 });
  assert.equal(distinctionOf(top + DISTINCTION_XP).count, 1);
  assert.equal(distinctionOf(top + 13000).count, 1);
  assert.equal(distinctionOf(top + 13000).xpToNext, 3000);
  assert.equal(distinctionOf(top + 5 * DISTINCTION_XP).count, 5);
  // only the top row of the career track carries it, and only once the top is reached
  assert.ok(careerTrack(top - 1).every((l) => l.distinction === null));
  const track = careerTrack(top + 13000);
  assert.equal(track[9].distinction.count, 1);
  assert.ok(track.slice(0, 9).every((l) => l.distinction === null));
});

test('every unit opens at a level of the ladder, and the career track lists it there', () => {
  for (const u of UNITS) assert.ok(u.unlockLevel >= 1 && u.unlockLevel <= LEVELS.length, u.id);
  const track = careerTrack(0);
  assert.equal(track.length, 10);
  assert.ok(track[9].isMax);
  for (const u of UNITS) assert.ok(track[u.unlockLevel - 1].unlocks.some((x) => x.unit === u), u.id);
});

test('the career notice names the old and new titles and the units that closed again', () => {
  // 1234 XP: Residente R2 (3 of 8) before, Interno(a) (2 of 10) now; the level-3 unit closes until Residente R1
  const ch = careerChange(fromStored(JSON.stringify({ version: 3, xp: 1234 })));
  assert.deepEqual(ch.from, { number: 3, title: 'Residente R2', of: 8 });
  assert.deepEqual(ch.to, { number: 2, title: 'Interno(a)', of: 10 });
  assert.deepEqual(ch.relocked.map((r) => [r.level, r.title]), [[3, 'Residente R1']]);
  assert.deepEqual(ch.relocked[0].units, UNITS.filter((u) => u.unlockLevel === 3));
  // 9000 XP: Chefe de Plantão before, Residente R3 now; every unit stays open
  const top = careerChange(fromStored(JSON.stringify({ version: 3, xp: 9000 })));
  assert.equal(top.from.title, 'Chefe de Plantão');
  assert.equal(top.to.title, 'Residente R3');
  assert.deepEqual(top.relocked, []);
  // no notice on a fresh career or once dismissed
  assert.equal(careerChange(fromStored(null)), null);
  assert.equal(careerChange({ xp: 1234, careerNotice: null }), null);
});
