// Speech balloons over the stage canvas, anchored to whoever speaks.
// One balloon for the doctor and one for the patient side; each shows that speaker's latest line,
// the newest one at full strength and the other dimmed, so the last question and answer stay visible.
// Each balloon keeps to its speaker's side of the stage (P2-18): the stage splits between the two speakers, so
// the balloons never overlap and never trade places, and a balloon holds still through the idle bob.
import { h } from './dom.js';

const GAP = 12, EDGE = 6;
const STILL = 4; // px a balloon may be off its spot before it moves (the speakers bob while idle)
const HALF_GAP = EDGE / 2 + STILL; // each side of the split, so two balloons held off their spots still never touch

export function createTalk() {
  const el = h('div', { class: 'talk', 'aria-live': 'polite' });
  const slots = {};
  for (const side of ['doctor', 'pt']) {
    const who = h('div', { class: 'who' });
    const text = h('div', { class: 'text' });
    const box = h('div', { class: `balloon ${side}`, 'data-who': side, hidden: true }, who, text);
    el.append(box);
    slots[side] = { box, who, text, anchor: null, size: null, pos: '' };
  }
  let gen = 0;
  let lastW = 0, lastH = 0;

  /** side: 'doctor' | 'pt'; anchor: 'doctor' | 'patient' | 'companion' (a key of IsoScene.anchors). */
  function say(side, name, anchor, text) {
    gen++;
    const s = slots[side];
    s.who.textContent = name;
    s.text.textContent = text;
    s.anchor = anchor;
    s.size = null;
    s.pos = ''; // a new line places afresh
    s.box.hidden = false;
    for (const [k, o] of Object.entries(slots)) o.box.classList.toggle('old', k !== side);
  }

  function hide(side) { const s = slots[side]; s.anchor = null; s.box.hidden = true; s.pos = ''; }
  function clear() { gen++; hide('doctor'); hide('pt'); }
  /** Clears after `ms` unless something was said in the meantime. */
  function clearLater(ms) { const g = gen; setTimeout(() => { if (g === gen) clear(); }, ms); }

  /** Called every frame with the scene's head anchors (CSS px in the canvas' box). */
  function place(anchors) {
    const W = el.clientWidth, H = el.clientHeight;
    // wrapping changes with the width, and the text's height cap with the height (the full sheet leaves none)
    if (W !== lastW || H !== lastH) { lastW = W; lastH = H; for (const s of Object.values(slots)) { s.size = null; s.pos = ''; } }
    // where the stage splits: halfway between the doctor and whoever speaks on the patient's side (the patient
    // when nobody has yet), kept wide enough for a balloon at its widest on each side
    const docPt = anchors.doctor, ptPt = anchors[slots.pt.anchor ?? 'patient'] ?? anchors.patient;
    let split = null;
    if (docPt && ptPt) {
      const widest = Math.min(300, 0.46 * W); // .balloon max-width in styles.css
      const lo = EDGE + widest + HALF_GAP, hi = W - lo;
      split = { mid: lo <= hi ? Math.max(lo, Math.min(hi, (docPt[0] + ptPt[0]) / 2)) : W / 2, docLeft: docPt[0] <= ptPt[0] };
    }
    for (const side of ['doctor', 'pt']) {
      const s = slots[side];
      if (s.box.hidden) continue;
      const pt = s.anchor && anchors[s.anchor];
      if (!pt) { s.box.style.visibility = 'hidden'; s.pos = ''; continue; }
      s.size ||= [s.box.offsetWidth, s.box.offsetHeight];
      const [bw, bh] = s.size;
      const onLeft = split && (side === 'doctor') === split.docLeft;
      const [from, to] = !split ? [EDGE, W - EDGE] : onLeft ? [EDGE, split.mid - HALF_GAP] : [split.mid + HALF_GAP, W - EDGE];
      const left = Math.max(from, Math.min(to - bw, pt[0] - bw / 2));
      let top = pt[1] - bh - GAP, below = false;
      if (top < EDGE) { top = pt[1] + GAP; below = true; }
      top = Math.max(EDGE, Math.min(H - bh - EDGE, top));
      const tail = Math.max(14, Math.min(bw - 14, pt[0] - left));
      const loose = pt[0] < left || pt[0] > left + bw; // pushed off its speaker to stay on its side: no tail
      // hold still unless the spot moved past the bob, or the tail flips
      const [pl, pt0, , pb, plo] = s.pos.split(',');
      if (s.pos && Math.abs(left - pl) <= STILL && Math.abs(top - pt0) <= STILL && String(below) === pb && String(loose) === plo) continue;
      s.pos = `${Math.round(left)},${Math.round(top)},${Math.round(tail)},${below},${loose}`;
      Object.assign(s.box.style, { left: `${Math.round(left)}px`, top: `${Math.round(top)}px`, visibility: 'visible' });
      s.box.style.setProperty('--tail', `${Math.round(tail)}px`);
      s.box.classList.toggle('below', below);
      s.box.classList.toggle('loose', loose);
    }
  }

  return { el, say, clear, clearLater, place };
}
