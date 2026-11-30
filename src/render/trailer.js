// The intro trailer (P4-07): a few seconds of a shift drawn with the scene's own primitives, ending on CPR.
// Four shots on one canvas: arrival at a UPA, the waiting room, a consultation, a team doing CPR, then the title.
import { IsoScene, shade } from './iso.js';
import { TRIAGE } from '../data/catalog.js';

/** Shot timeline in seconds; the title shows from TITLE_AT and the trailer ends at END. */
export const SHOTS = [
  { id: 'arrival', from: 0, to: 3.2 },
  { id: 'waiting', from: 3.2, to: 6.4 },
  { id: 'consult', from: 6.4, to: 9.6 },
  { id: 'cpr', from: 9.6, to: 14.6 },
];
export const TITLE_AT = 12.4;
export const END = 14.6;
/** Chest compressions per minute in the CPR shot: inside the guideline's 100 to 120 (see paintCpr). */
export const CPR_RATE = 110;

const UPA = { floor: '#dcd6cf', wall: '#e9a15b', accent: '#b5561d' }; // the UPA palette in src/data/catalog.js
const DOCTOR = { skin: '#d7a27a', hair: '#3a2a1e', shirt: '#ffffff', build: 'adult', coat: true };
const SEATED = [
  { look: { skin: '#e0b48f', hair: '#2a1a12', figure: 'm', build: 'adult' }, triage: 'yellow' },
  { look: { skin: '#9a6644', hair: '#1c120c', figure: 'f', build: 'adult' }, triage: 'green' },
  null,
  { look: { skin: '#f0c9a6', hair: '#c9c9c9', figure: 'f', build: 'elder' }, triage: 'orange' },
  { look: { skin: '#c68b62', hair: '#2b1b12', figure: 'm', build: 'adult' }, triage: 'blue' },
  { look: { skin: '#e2b896', hair: '#4a3020', figure: 'm', build: 'infant' }, companion: { skin: '#d9a77f', hair: '#2b1b12', figure: 'f', build: 'adult' }, triage: 'yellow' },
  null,
  { look: { skin: '#b97f56', hair: '#1c120c', figure: 'm', build: 'elder' }, triage: 'green' },
  { look: { skin: '#f2d0b0', hair: '#7a4a24', figure: 'f', build: 'adult' }, triage: 'green' },
  null,
  { look: { skin: '#8a5a3c', hair: '#120c08', figure: 'm', build: 'child' }, companion: { skin: '#8a5a3c', hair: '#120c08', figure: 'm', build: 'adult' }, triage: 'yellow' },
  { look: { skin: '#e0b48f', hair: '#3a2a1e', figure: 'f', build: 'adult' }, triage: 'blue' },
];
const VISITOR = { skin: '#c68b62', hair: '#2b1b12', shirt: '#e85d75', figure: 'f', build: 'adult' };
const ease = (f) => (f <= 0 ? 0 : f >= 1 ? 1 : f * f * (3 - 2 * f));

export class Trailer extends IsoScene {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{ still?: boolean, onShot?: (id: string) => void, onTitle?: () => void, onEnd?: () => void }} opts
   * still: one frame of the CPR shot with the title, painted again only on resize (reduced motion).
   */
  constructor(canvas, { still = false, paused = false, onShot, onTitle, onEnd } = {}) {
    super(canvas);
    this.still = still;
    // paused: the first frame of the arrival waits behind the start screen until play()
    this.paused = paused;
    this.handlers = { onShot, onTitle, onEnd };
    this.t0 = null;
    this.shot = null;
    this.titled = false;
    this.ended = false;
    this.painted = false;
    this.elapsed = 0;
  }

  resize() {
    super.resize();
    // a tall phone screen fits the room by its width: a little closer than the shift's scene, which shares the screen
    this.baseScale = Math.max(this.scale, Math.min(this.w / 500, this.h / 600));
    this.painted = false;
  }

  /** Points the camera at world point `c` with `zoom` times the room's own fit. */
  camera(zoom, [x, y, z]) {
    this.scale = this.baseScale * zoom;
    this.ox = 0; this.oy = 0;
    const [px, py] = this.P(x, y, z);
    this.ox = this.w / 2 - px; this.oy = this.h / 2 - py;
  }

  /** Starts the animation from its first shot (after the start screen). */
  play() { this.paused = false; this.t0 = null; this.shot = null; }

  frame(t) {
    if (this.paused) {
      if (this.painted) return;
      this.painted = true;
      this.setUnit(null);
      this.g.clearRect(0, 0, this.w, this.h);
      this.paintArrival(0);
      return;
    }
    if (this.still) {
      if (this.painted) return;
      this.painted = true;
      this.elapsed = END;
      this.enterShot(SHOTS[SHOTS.length - 1]);
      this.paintCpr(0, SHOTS[3].to - SHOTS[3].from);
      if (!this.titled) { this.titled = true; this.handlers.onTitle?.(); }
      return;
    }
    if (this.t0 == null) this.t0 = t;
    const e = t - this.t0;
    this.elapsed = e;
    const shot = SHOTS.find((s) => e < s.to) ?? SHOTS[SHOTS.length - 1];
    if (shot !== this.shot) this.enterShot(shot);
    const local = e - shot.from;
    if (shot.id === 'consult') {
      this.camera(1.1 + 0.15 * ease(local / 3), [3.4, 3.2, 0.6]);
      super.frame(t);
    } else {
      this.time = t;
      this.g.clearRect(0, 0, this.w, this.h);
      if (shot.id === 'arrival') this.paintArrival(local);
      else if (shot.id === 'waiting') this.paintWaiting(local);
      else this.paintCpr(local, e);
    }
    if (!this.titled && e >= TITLE_AT) { this.titled = true; this.handlers.onTitle?.(); }
    if (!this.ended && e >= END) { this.ended = true; this.handlers.onEnd?.(); }
  }

  enterShot(shot) {
    this.shot = shot;
    if (shot.id === 'consult') {
      this.setUnit({ type: 'upa', palette: UPA });
      this.enter({ skin: '#e0b48f', hair: '#2a1a12', shirt: '#5a8fd0', figure: 'm', build: 'adult' }, null);
    } else this.setUnit(null);
    this.handlers.onShot?.(shot.id);
  }

  /** A UPA 24h from outside, at its scale (docs/ART-DIRECTION.md): a wide single-storey block, a covered entrance and an ambulance bay. */
  paintArrival(local) {
    this.camera(0.95 + 0.2 * ease(local / 3.2), [4.2, 3.6, 0.8]);
    const wall = '#efe7da', glass = '#a9cfe0', post = '#cfd3d6';
    // street, sidewalk and a strip of grass
    this.poly([[-2, -1, 0], [10, -1, 0], [10, 9, 0], [-2, 9, 0]], '#9aa0a6');
    this.poly([[-2, 3.6, 0], [10, 3.6, 0], [10, 4.9, 0], [-2, 4.9, 0]], '#cdc7bc', 'rgba(0,0,0,0.06)');
    this.poly([[-2, -1, 0], [0.4, -1, 0], [0.4, 3.6, 0], [-2, 3.6, 0]], '#8fb873');
    for (let x = -1; x < 10; x += 1.6) this.poly([[x, 6.9, 0], [x + 0.8, 6.9, 0], [x + 0.8, 7.0, 0], [x, 7.0, 0]], '#f2efe6');
    // the building
    this.box(0.5, 0.4, 0, 7, 3.2, 2.0, wall);
    this.box(0.4, 0.3, 2.0, 7.2, 3.4, 0.12, '#d8d0c2');
    const front = (x0, x1, z0, z1, c) => this.poly([[x0, 3.6, z0], [x1, 3.6, z0], [x1, 3.6, z1], [x0, 3.6, z1]], c, 'rgba(0,0,0,0.18)');
    front(0.5, 7.5, 1.62, 1.86, UPA.accent); // band in the unit's accent
    for (const x of [0.9, 1.9, 5.1]) front(x, x + 0.7, 0.8, 1.35, glass);
    front(3.55, 4.65, 0, 1.25, shade(glass, 0.9)); // glass doors
    this.poly([[4.1, 3.6, 0], [4.12, 3.6, 0], [4.12, 3.6, 1.25], [4.1, 3.6, 1.25]], shade(glass, 0.6));
    for (const x of [7.5]) this.poly([[x, 0.4, 0.8], [x, 1.1, 0.8], [x, 1.1, 1.35], [x, 0.4, 1.35]], glass, 'rgba(0,0,0,0.18)');
    // a bench and a small tree on the sidewalk
    this.box(1.4, 4.0, 0, 1.0, 0.35, 0.35, '#8a6a4a');
    this.box(0.1, 4.2, 0, 0.18, 0.18, 0.8, '#7a5a3a');
    this.box(-0.25, 3.85, 0.8, 0.9, 0.9, 0.7, '#4f9d55');
    // the doctor walks in, seen from behind
    const f = ease(local / 2.7);
    const walking = local < 2.7;
    const bob = walking ? Math.abs(Math.sin(local * 9)) * 0.05 : 0;
    this.person(3.9, 6.8 - 3.1 * f, { ...DOCTOR, back: true }, bob);
    // covered entrance
    for (const [x, y] of [[3.25, 4.55], [4.85, 4.55]]) this.box(x, y, 0, 0.09, 0.09, 1.95, post);
    this.box(3.15, 3.6, 1.95, 1.9, 1.05, 0.1, UPA.accent);
    // ambulance bay: a roof on posts and the ambulance under it
    for (const [x, y] of [[7.4, 3.65], [7.4, 5.75]]) this.box(x, y, 0, 0.09, 0.09, 2.0, post);
    this.box(5.6, 3.6, 2.0, 1.95, 2.3, 0.1, '#c9ced4');
    for (const [x, y] of [[6.05, 4.0], [6.05, 5.6], [6.85, 4.0], [6.85, 5.6]]) this.box(x, y, 0, 0.18, 0.3, 0.22, '#24282e');
    this.box(5.95, 3.8, 0.18, 1.05, 1.75, 1.0, '#f4f4f4');
    this.box(5.95, 5.55, 0.18, 1.05, 0.6, 0.7, '#f4f4f4');
    this.poly([[7.0, 5.6, 0.62], [7.0, 6.1, 0.62], [7.0, 6.1, 0.82], [7.0, 5.6, 0.82]], '#6f8fa3'); // windshield side
    this.poly([[7.0, 3.85, 0.5], [7.0, 6.1, 0.5], [7.0, 6.1, 0.6], [7.0, 3.85, 0.6]], UPA.accent); // stripe
    this.box(6.3, 4.2, 1.18, 0.35, 0.25, 0.1, walking && Math.sin(local * 6) > 0 ? '#f5b041' : '#c98a2a'); // light
  }

  /** The waiting room: rows of seats facing the room, patients in their triage colors, one more walking in. */
  paintWaiting(local) {
    this.camera(1.0 + 0.12 * ease(local / 3.2), [3.8 + 0.5 * ease(local / 3.2), 3.2, 0.6]);
    this.room(UPA);
    // reception counter with a clerk behind it, and a TV on the wall
    this.person(6.2, 0.35, { skin: '#9a6644', hair: '#1c120c', shirt: '#2a9d8f', figure: 'f', build: 'adult' });
    this.box(5.4, 0.9, 0, 2.2, 0.6, 1.0, '#c9a27a');
    this.box(5.35, 0.85, 1.0, 2.3, 0.7, 0.06, '#e6d8c4');
    this.poly([[1.4, 0, 1.4], [2.9, 0, 1.4], [2.9, 0, 2.2], [1.4, 0, 2.2]], '#30343b', 'rgba(0,0,0,0.3)');
    this.poly([[1.5, 0, 1.48], [2.8, 0, 1.48], [2.8, 0, 2.12], [1.5, 0, 2.12]], '#6fc3df');
    let i = 0;
    for (const y of [2.3, 4.1]) {
      for (const x of [0.9, 1.85, 2.8, 3.75, 4.7]) {
        const seat = SEATED[i++ % SEATED.length];
        this.box(x - 0.3, y - 0.32, 0.4, 0.6, 0.1, 0.55, '#5c6f82'); // backrest
        this.box(x - 0.3, y - 0.25, 0, 0.6, 0.55, 0.4, '#6d8196'); // seat
        if (!seat) continue;
        const color = TRIAGE[seat.triage].color;
        const infant = seat.look.build === 'infant';
        const sitter = infant ? { ...seat.companion, shirt: shade(color, 1.25) } : { ...seat.look, shirt: color };
        const carry = infant ? { ...seat.look, shirt: color } : null;
        const breath = Math.sin(local * 2 + i) * 0.01;
        const [hx, hy] = this.person(x - 0.21, y - 0.2, sitter, breath, carry, y + 0.3);
        this.tag(hx, hy, color);
      }
    }
    // someone arriving walks to the counter
    const f = ease(local / 2.6);
    const walking = local < 2.6;
    this.person(5.4 + 0.6 * f, 6.4 - 4.3 * f, VISITOR, walking ? Math.abs(Math.sin(local * 9)) * 0.05 : 0);
  }

  /** Triage tag over a head, as the waiting-room strip draws it. */
  tag(hx, hy, color) {
    const g = this.g, s = this.scale, t = 5 * s, ty = hy - 8 * s;
    g.beginPath(); g.moveTo(hx, ty - t); g.lineTo(hx + t, ty); g.lineTo(hx, ty + t); g.lineTo(hx - t, ty); g.closePath();
    g.fillStyle = color; g.fill(); g.strokeStyle = '#1c1c1c'; g.lineWidth = 1.2; g.stroke();
  }

  /**
   * CPR on an adult, drawn as the guidelines describe it. Wording checked in the Resuscitation Council UK 2025
   * Adult Basic Life Support guideline (based on the ERC Guidelines 2025), "High-quality chest compressions":
   * "Place the heel of one hand on the lower half of the sternum ("in the centre of the chest")" and "Compress the
   * chest at a rate of 100–120 min-1 with as few interruptions as possible"; "Rescue breaths": "alternate 30 chest
   * compressions with 2 rescue breaths". Same rate in the 2025 AHA Guidelines for CPR and ECC, Part 7: Adult Basic
   * Life Support, Circulation 2025;152(16 suppl 2):S448-S478, doi:10.1161/CIR.0000000000001369.
   * - hands stacked on the lower half of the sternum, arms straight, shoulders over the hands;
   * - compressions at CPR_RATE (110/min); the depth is stylized, not to scale;
   * - a second rescuer at the head keeps the bag-mask seal; at 30:2 the few seconds shown are a run of
   *   compressions with no breath given;
   * - the monitor stays dark, so no rhythm is depicted.
   * `local` is the time since the shot began (it drives the camera), `e` the time since the trailer began.
   */
  paintCpr(local, e) {
    this.camera(1.25 + 0.45 * ease(local / 1.8), [3.9, 2.9, 0.9]);
    this.room(UPA);
    const g = this.g;
    const depth = 0.06;
    const c = this.still ? depth / 2 : depth * (0.5 - 0.5 * Math.cos(2 * Math.PI * (CPR_RATE / 60) * e));
    // monitor on its stand (screen dark) and the crash cart
    this.box(1.6, 0.5, 0, 0.4, 0.4, 1.2, '#8e99a4');
    this.box(1.45, 0.55, 1.2, 0.7, 0.2, 0.5, '#30343b');
    this.box(6.2, 2.4, 0, 0.8, 0.6, 1.0, '#d64545');
    this.box(6.22, 3.0, 0.3, 0.76, 0.01, 0.04, '#f5f5f5');
    this.box(6.22, 3.0, 0.65, 0.76, 0.01, 0.04, '#f5f5f5');
    // the team: a doctor in a white coat at the head, facing the feet, both hands forward on the bag-mask, and a
    // nurse in scrubs and a scrub cap doing the compressions
    const a = { skin: '#c68b62', hair: '#2b1b12', shirt: '#fafafa', figure: 'f', build: 'adult', coat: true };
    this.person(3.62, 0.85, a);
    this.box(3.6, 1.15, 1.08, 0.08, 0.75, 0.08, a.shirt);
    this.box(3.98, 1.15, 1.08, 0.08, 0.75, 0.08, a.shirt);
    // compressor's legs and hips, on the far side, behind the stretcher
    const r = { skin: '#9a6644', hair: '#1c120c', shirt: '#2a9d8f', cap: '#5cc0b4' };
    this.box(2.6, 2.66, 0, 0.3, 0.18, 0.75, r.shirt); // scrub trousers
    this.box(2.6, 2.94, 0, 0.3, 0.18, 0.75, r.shirt);
    this.box(2.6, 2.62, 0.75, 0.4, 0.5, 0.3, r.shirt);
    // stretcher
    this.box(3.2, 1.8, 0, 1.4, 2.9, 0.6, '#b9c2cb');
    this.box(3.25, 1.85, 0.6, 1.3, 2.8, 0.12, '#f2f5f7');
    // the patient, supine, head toward the airway rescuer; a sheet over the legs
    const p = { skin: '#e0b48f', hair: '#3a2a1e', gown: '#9fc6e8' };
    this.box(3.68, 1.92, 0.72, 0.38, 0.36, 0.3, p.skin);
    this.box(3.66, 1.9, 0.72, 0.42, 0.1, 0.32, p.hair);
    this.box(3.74, 2.02, 1.02, 0.26, 0.24, 0.08, '#f4f8fb'); // mask over nose and mouth
    this.box(3.82, 1.86, 1.06, 0.1, 0.16, 0.08, '#8e99a4'); // valve
    this.box(3.72, 1.32, 1.02, 0.3, 0.54, 0.26, '#f2c14e'); // bag, in the airway rescuer's hands
    this.box(3.5, 2.32, 0.72, 0.74, 0.95, 0.3 - c, p.gown); // chest, moving with each compression
    this.box(3.32, 2.38, 0.72, 0.16, 0.85, 0.14, p.skin);
    this.box(4.26, 2.38, 0.72, 0.16, 0.85, 0.14, p.skin);
    this.box(3.36, 3.27, 0.72, 1.08, 1.35, 0.16, '#cfe0d8');
    // compressor's torso leaning over, head, and straight arms down to the stacked hands
    const hx = 3.87, hy = 2.82, hz = 1.03 - c;
    this.box(2.72, 2.62, 1.0, 0.36, 0.5, 0.42 - c, r.shirt);
    this.box(2.85, 2.66, 1.42 - c, 0.32, 0.42, 0.12, r.shirt);
    this.box(2.86, 2.7, 1.54 - c, 0.3, 0.34, 0.32, r.skin);
    this.box(2.84, 2.68, 1.8 - c, 0.34, 0.38, 0.07, r.hair);
    this.box(2.83, 2.67, 1.84 - c, 0.36, 0.4, 0.1, r.cap); // scrub cap
    const [e1x, e1y] = this.P(3.16, 2.78, 1.74 - c), [e2x, e2y] = this.P(3.16, 2.92, 1.74 - c);
    g.fillStyle = '#1c1c1c';
    g.fillRect(e1x - 1, e1y - 1, 2.2 * this.scale, 2.2 * this.scale);
    g.fillRect(e2x - 1, e2y - 1, 2.2 * this.scale, 2.2 * this.scale);
    const edge = 'rgba(0,0,0,0.18)';
    for (const sy of [2.66, 3.02]) {
      this.poly([[3.05, sy, 1.44 - c], [3.05, sy + 0.1, 1.44 - c], [hx, hy + 0.03, hz + 0.06], [hx, hy - 0.03, hz + 0.06]], shade(r.shirt, 0.95), edge);
      this.poly([[3.05, sy + 0.1, 1.44 - c], [3.05, sy + 0.1, 1.34 - c], [hx, hy + 0.03, hz], [hx, hy + 0.03, hz + 0.06]], shade(r.shirt, 0.72), edge);
    }
    this.box(hx - 0.08, hy - 0.09, hz - 0.02, 0.18, 0.18, 0.07, r.skin); // stacked hands
  }
}
