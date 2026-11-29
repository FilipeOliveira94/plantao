// Unit tests for the instant reward reveal (P2-17): the order and timing of the items and their sounds.
// Usage: node --test tools/test-reward.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { revealTimes, parseSound, DEFAULT_GAP } from '../src/ui/reward.js';

test('items show in order, each after its gap; sounds follow their items', () => {
  const t = revealTimes([{ sound: 'star:1', gap: 260 }, { sound: 'star:2', gap: 260 }, { sound: '', gap: 260 }, { sound: 'gain', gap: 160 }, { sound: 'stamp', gap: 300 }]);
  assert.deepEqual(t.map((x) => x.at), [260, 520, 780, 940, 1240]);
  assert.deepEqual(t.map((x) => x.sound), ['star:1', 'star:2', null, 'gain', 'stamp']);
});

test('a missing or invalid gap uses the default', () => {
  assert.deepEqual(revealTimes([{}, { gap: NaN }]).map((x) => x.at), [DEFAULT_GAP, 2 * DEFAULT_GAP]);
  assert.deepEqual(revealTimes([]), []);
});

test('sound names take an optional numeric argument', () => {
  assert.deepEqual(parseSound('star:3'), { name: 'star', arg: 3 });
  assert.deepEqual(parseSound('levelUp'), { name: 'levelUp', arg: undefined });
});
