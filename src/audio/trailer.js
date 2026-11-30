// Sound of the intro trailer (P4-07), synthesized like the rest of the game's sound. Everything is scheduled at
// start on its own bus, so stop() silences what is still to come in one go.
import { soundBus } from './sfx.js';
import { SHOTS, TITLE_AT, CPR_RATE } from '../render/trailer.js';

let bus = null;

const shot = (id) => SHOTS.find((s) => s.id === id);

export const trailerSound = {
  /** Schedules the whole trailer from now. Does nothing without WebAudio or while muted (sfx's mute). */
  start() {
    this.stop();
    bus = soundBus();
    if (!bus) return;
    const t = (at, freq, opts) => bus.tone(freq, { at, ...opts });
    const steps = (from, to) => { for (let a = from; a < to; a += 0.36) t(a, 120, { dur: 0.05, type: 'triangle', vol: 0.12 }); };
    // a slow chiptune line under the first three shots: one note per beat, A minor
    const line = [57, 60, 64, 62, 60, 64, 67, 65, 64, 62, 60, 59, 57, 60, 64, 69];
    line.forEach((m, i) => t(0.2 + i * 0.6, 440 * 2 ** ((m - 69) / 12), { dur: 0.5, type: 'triangle', vol: 0.12 }));
    // arrival: footsteps, then the automatic door
    steps(0.2, 2.7);
    t(2.8, 660, { dur: 0.25, vol: 0.18, slide: 120 });
    // waiting room: the call chime
    const w = shot('waiting').from;
    t(w + 1.6, 784, { dur: 0.35, vol: 0.3 }); t(w + 1.9, 587, { dur: 0.5, vol: 0.3 });
    // consultation: the patient walks in
    const c = shot('consult').from;
    steps(c + 0.1, c + 2.2);
    // CPR: an alarm, then a soft tick on each compression
    const r = shot('cpr').from;
    for (let i = 0; i < 3; i++) t(r + i * 0.22, 960, { dur: 0.12, type: 'square', vol: 0.12 });
    for (let a = r + 0.8; a < TITLE_AT + 1.2; a += 60 / CPR_RATE) t(a, 1500, { dur: 0.03, type: 'triangle', vol: 0.07 });
    // the title
    [523, 659, 784, 1046].forEach((f, i) => t(TITLE_AT + i * 0.1, f, { dur: 0.9 - i * 0.1, type: 'triangle', vol: 0.22 }));
  },
  /** Silences everything scheduled. */
  stop() { bus?.stop(); bus = null; },
  /** True while the trailer's sound bus is connected. */
  get on() { return !!bus?.on; },
};
