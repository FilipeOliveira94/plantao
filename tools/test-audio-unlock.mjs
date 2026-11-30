// Unit tests for the iOS audio unlock (P2-23): the first user gesture creates and resumes the AudioContext inside
// its handler, asks for playback audio (the silent switch) and plays a silent sample.
// The tests share the module's one context, so they run in file order.
// Usage: node --test tools/test-audio-unlock.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';

const log = [];
let inHandler = false;
class FakeContext {
  constructor() { this.state = 'suspended'; this.sampleRate = 44100; this.destination = {}; this.currentTime = 0; log.push({ op: 'create', inHandler }); }
  resume() { log.push({ op: 'resume', inHandler }); this.state = 'running'; return Promise.resolve(); }
  createGain() { return { gain: { value: 1 }, connect() {} }; }
  createBuffer() { return {}; }
  createBufferSource() { return { connect() {}, start() { log.push({ op: 'silent', inHandler }); } }; }
}
globalThis.window = { webkitAudioContext: FakeContext };
Object.defineProperty(globalThis, 'navigator', { value: { audioSession: { type: 'auto' } }, configurable: true });

const { installAudioUnlock, UNLOCK_EVENTS, audioContext, sfx } = await import('../src/audio/sfx.js');

test('the first gesture creates and resumes the context inside its handler', () => {
  const target = new EventTarget();
  // wrap the dispatch so the fake context knows it runs inside the gesture handler
  installAudioUnlock({ addEventListener: (type, fn, opts) => target.addEventListener(type, (e) => { inHandler = true; try { fn(e); } finally { inHandler = false; } }, opts) });
  assert.equal(log.length, 0, 'nothing is created before a gesture');
  target.dispatchEvent(new Event('touchend'));
  assert.deepEqual(log.map((x) => x.op), ['create', 'resume', 'silent']);
  assert.ok(log.every((x) => x.inHandler), 'every step ran synchronously in the handler');
  assert.equal(navigator.audioSession.type, 'playback');
  assert.equal(audioContext().state, 'running');
});

test('a later gesture resumes a context iOS interrupted', () => {
  const target = new EventTarget();
  installAudioUnlock(target);
  audioContext().state = 'interrupted';
  log.length = 0;
  target.dispatchEvent(new Event('click'));
  assert.deepEqual(log.map((x) => x.op), ['resume']);
});

test('a muted game asks for ambient audio, so it leaves the player\'s own audio alone', () => {
  sfx.setMuted(true);
  assert.equal(navigator.audioSession.type, 'ambient');
  sfx.setMuted(false);
  assert.equal(navigator.audioSession.type, 'playback');
});

test('the unlock listens to the gestures iOS counts as user activation', () => {
  assert.deepEqual(UNLOCK_EVENTS, ['touchend', 'click', 'keydown']);
});
