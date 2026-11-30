// The intro trailer (P4-07) as a full-screen overlay over the menu: the canvas, one caption per shot, the title,
// and "Pular". Any key or a tap on the picture also ends it. On the first visit it opens on a start screen whose
// button starts it: browsers play sound only after a gesture, and the trailer must have its sound. Under reduced
// motion it is a still of the last shot with the title and "Continuar", silent, and it stays until the player
// closes it.
import { h } from './dom.js';
import { Trailer } from '../render/trailer.js';
import { trailerSound } from '../audio/trailer.js';
import { sfx } from '../audio/sfx.js';

const CAPTIONS = {
  arrival: '07h. Começa o plantão.',
  waiting: 'A sala de espera enche.',
  consult: 'Cada consulta conta.',
  cpr: 'E às vezes, tudo para.',
};
// keys that never end it: modifiers, and function keys (reload, full screen, developer tools)
const IGNORED_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'AltGraph', 'CapsLock']);
const ignored = (e) => IGNORED_KEYS.has(e.key) || e.ctrlKey || e.metaKey || e.altKey || /^F\d{1,2}$/.test(e.key);

let current = null;

/** True while the trailer is on screen. */
export const trailerOpen = () => !!current;

/**
 * Shows the trailer over `behind` (made inert meanwhile).
 * @param {{ behind: HTMLElement, still: boolean, start: boolean, onClose?: () => void }} opts
 * still: the reduced-motion version (silent, no start screen); start: wait on the start screen first (the first
 * visit, before any gesture); otherwise it plays at once, with sound, from the gesture that opened it
 */
export function playTrailer({ behind, still, start, onClose }) {
  if (current) return current;
  const caption = h('p', { class: 'trailer-caption', 'aria-live': 'polite' });
  const title = h('div', { class: 'trailer-title', hidden: true }, h('span', { 'aria-hidden': 'true' }, '🩺 '), 'Plantão');
  const canvas = h('canvas', { class: 'trailer-canvas', 'aria-hidden': 'true' });
  const skip = h('button', { type: 'button', class: 'btn trailer-skip', onclick: () => close() }, still ? 'Continuar' : 'Pular');
  let waiting = !still && start;
  const watch = h('button', { type: 'button', class: 'btn primary trailer-play', onclick: () => begin() }, '▶ Assistir ao trailer');
  const startCard = waiting ? h('div', { class: 'trailer-start' },
    h('div', { class: 'trailer-title' }, h('span', { 'aria-hidden': 'true' }, '🩺 '), 'Plantão'),
    h('p', { class: 'trailer-lead' }, sfx.muted ? 'Um plantão em poucos segundos.' : 'Um plantão em poucos segundos. Com som.'),
    watch) : null;
  const root = h('div', { class: `trailer${still ? ' still' : ''}${waiting ? ' is-waiting' : ''}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Trailer do Plantão' },
    canvas, h('div', { class: 'trailer-text' }, title, caption), startCard, skip);
  // a tap on the picture ends it (a click, not a pointerdown, so the tap never reaches the menu underneath)
  // (a button's own click bubbles here too: "Assistir ao trailer" has just left the start screen by then)
  root.addEventListener('click', (e) => { if (!still && !waiting && !e.target.closest('button')) close(); });
  const onKey = (e) => {
    if (ignored(e)) return;
    // auto-repeat of a key already down (an Enter held on the start button) never ends it
    if (e.repeat) { e.preventDefault(); e.stopPropagation(); return; }
    // on the start screen the keys work the buttons as usual; Escape skips
    if (waiting && e.key !== 'Escape') return;
    e.preventDefault(); e.stopPropagation();
    // Tab keeps the focus on the only button instead of ending it (screen readers move with Tab)
    if (e.key === 'Tab') { skip.focus({ preventScroll: true }); return; }
    // the key is used up here: while it is held (auto-repeat) and on its keyup it must not press the menu button
    // that gets the focus back (Firefox clicks a button on a Space keyup)
    const done = () => { document.removeEventListener('keydown', eat, true); document.removeEventListener('keyup', eat, true); };
    const eat = (u) => {
      if (u.key !== e.key || (u.type === 'keydown' && !u.repeat)) return;
      u.preventDefault(); u.stopPropagation();
      if (u.type === 'keyup') done();
    };
    document.addEventListener('keydown', eat, true);
    document.addEventListener('keyup', eat, true);
    setTimeout(done, 5000);
    close();
  };
  // a hidden tab pauses the picture but not the sound: end it there
  const onHide = () => { if (document.hidden && !waiting) close(); };
  document.addEventListener('keydown', onKey, true);
  document.addEventListener('visibilitychange', onHide);
  behind.inert = true;
  document.body.append(root);

  const scene = new Trailer(canvas, {
    still,
    paused: waiting,
    onShot: (id) => { caption.textContent = CAPTIONS[id]; },
    onTitle: () => { title.hidden = false; },
    onEnd: () => close(),
  });
  /** Leaves the start screen: the picture starts, and the sound with it (inside the button's click). */
  function begin() {
    if (!waiting) return;
    waiting = false;
    startCard.remove();
    root.classList.remove('is-waiting');
    scene.play();
    trailerSound.start();
    skip.focus({ preventScroll: true });
  }
  if (waiting) watch.focus({ preventScroll: true });
  else {
    if (!still) trailerSound.start();
    skip.focus({ preventScroll: true });
  }

  function close() {
    if (current !== handle) return;
    current = null;
    scene.stop();
    trailerSound.stop();
    document.removeEventListener('keydown', onKey, true);
    document.removeEventListener('visibilitychange', onHide);
    root.remove();
    behind.inert = false;
    onClose?.();
  }
  const handle = { close, scene, root };
  current = handle;
  return handle;
}
