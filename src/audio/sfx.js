// Sounds synthesized with WebAudio: no external audio files.

let ctx = null;
let muted = false;
let master = null;

// iOS mutes Web Audio on the silent switch unless the page asks for playback audio (Safari 17+). A muted game
// asks for ambient audio instead, so it does not stop the player's podcast or music.
function audioSession() {
  try { if (navigator.audioSession) navigator.audioSession.type = muted ? 'ambient' : 'playback'; } catch { /* not supported */ }
}

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioSession();
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
  }
  // iOS may also leave it 'interrupted' (a call, the lock screen); resume() needs a user gesture to work there
  if (ctx.state !== 'running' && ctx.state !== 'closed') Promise.resolve(ctx.resume()).catch(() => {});
  return ctx;
}

/**
 * Creates and resumes the AudioContext inside a user gesture, where iOS allows it (P2-23): a resume from a timer
 * or after an await stays muted. Also plays one silent sample, which older iOS needs to unlock the output.
 */
function unlock() {
  const c = ac();
  if (!c || unlocked) return;
  try {
    const src = c.createBufferSource();
    src.buffer = c.createBuffer(1, 1, c.sampleRate);
    src.connect(c.destination);
    src.start(0);
    unlocked = true;
  } catch { /* try again on the next gesture */ }
}
let unlocked = false;

/** The gestures that count as user activation on iOS; pointerdown and touchstart do not. */
export const UNLOCK_EVENTS = ['touchend', 'click', 'keydown'];

/**
 * Unlocks audio on every user gesture anywhere in `target` (capture phase, before the game's own handlers), so
 * the first tap starts the sound and a later one brings it back after iOS interrupts it.
 */
export function installAudioUnlock(target = document) {
  for (const type of UNLOCK_EVENTS) target.addEventListener(type, unlock, { capture: true, passive: true });
}

function tone(freq, { at = 0, dur = 0.15, type = 'sine', vol = 0.6, slide = 0, out = null } = {}) {
  const c = ac();
  if (!c || muted) return;
  const t0 = c.currentTime + at;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.linearRampToValueAtTime(freq + slide, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(out ?? master);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

/**
 * A sound bus on the master output, for a sequence that must go silent at once (the intro trailer, P4-07):
 * `tone(freq, opts)` schedules on it (muted: nothing), `stop()` disconnects it, cutting what is already scheduled.
 * Null without WebAudio.
 */
export function soundBus() {
  const c = ac();
  if (!c) return null;
  const bus = c.createGain();
  bus.connect(master);
  let on = true;
  return {
    tone: (freq, opts = {}) => { if (on) tone(freq, { ...opts, out: bus }); },
    stop() { if (on) { on = false; bus.disconnect(); } },
    get on() { return on; },
  };
}

/** The shared AudioContext (created on first use), or null without WebAudio. */
export function audioContext() { return ac(); }

export const sfx = {
  setMuted(v) { muted = v; audioSession(); },
  get muted() { return muted; },
  unlock,
  click() { tone(880, { dur: 0.04, type: 'square', vol: 0.15 }); },
  // two-tone "ding-dong" queue call
  call() { tone(784, { dur: 0.35, vol: 0.5 }); tone(587, { at: 0.3, dur: 0.5, vol: 0.5 }); },
  step() { tone(120, { dur: 0.05, type: 'triangle', vol: 0.12 }); },
  page() { tone(1200, { dur: 0.03, type: 'triangle', vol: 0.08 }); },
  result() { tone(1046, { dur: 0.08, vol: 0.3 }); tone(1318, { at: 0.08, dur: 0.12, vol: 0.3 }); },
  monitor() { tone(1000, { dur: 0.09, type: 'sine', vol: 0.12 }); },
  alarm() { for (let i = 0; i < 3; i++) tone(960, { at: i * 0.22, dur: 0.12, type: 'square', vol: 0.18 }); },
  good() { [523, 659, 784, 1046].forEach((f, i) => tone(f, { at: i * 0.08, dur: 0.18, vol: 0.35 })); },
  bad() { tone(220, { dur: 0.25, type: 'sawtooth', vol: 0.2, slide: -60 }); tone(180, { at: 0.2, dur: 0.35, type: 'sawtooth', vol: 0.2, slide: -40 }); },
  badge() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, { at: i * 0.1, dur: 0.25, type: 'triangle', vol: 0.35 })); },
  // the reward reveal (P2-17): a rising note per star, a tick per score line, the "certeiro" stamp, the streak
  star(n = 1) { const f = [784, 988, 1175][n - 1] ?? 1175; tone(f, { dur: 0.16, type: 'triangle', vol: 0.35 }); tone(f * 2, { at: 0.04, dur: 0.1, vol: 0.12 }); },
  gain() { tone(1318, { dur: 0.07, vol: 0.18 }); },
  // Splins (P2-20): a gem back on a right case; a gem breaking (harder for a harmful management)
  splin() { [1568, 2093].forEach((f, i) => tone(f, { at: i * 0.06, dur: 0.14, type: 'triangle', vol: 0.25 })); },
  crack(hard = false) {
    tone(hard ? 1400 : 1700, { dur: 0.05, type: 'square', vol: 0.12, slide: -900 });
    tone(hard ? 160 : 260, { at: 0.05, dur: hard ? 0.4 : 0.2, type: 'sawtooth', vol: hard ? 0.24 : 0.14, slide: -80 });
  },
  loss() { tone(196, { dur: 0.14, type: 'triangle', vol: 0.22, slide: -30 }); },
  stamp() { tone(90, { dur: 0.12, type: 'square', vol: 0.25, slide: -40 }); [523, 659, 784].forEach((f) => tone(f, { at: 0.08, dur: 0.4, type: 'triangle', vol: 0.22 })); },
  streak() { [880, 1175].forEach((f, i) => tone(f, { at: i * 0.07, dur: 0.12, type: 'square', vol: 0.12 })); },
  levelUp() { [523, 659, 784, 659, 784, 1046].forEach((f, i) => tone(f, { at: i * 0.12, dur: 0.22, type: 'triangle', vol: 0.4 })); },
};
