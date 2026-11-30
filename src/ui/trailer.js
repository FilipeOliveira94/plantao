// The intro trailer (P4-07) as a full-screen overlay over the menu: the canvas, one caption per shot, the title,
// and "Pular". Any key or a tap on the picture also ends it. Under reduced motion it is a still of the last shot
// with the title and "Continuar", silent, and it stays until the player closes it.
import { h } from './dom.js';
import { Trailer } from '../render/trailer.js';
import { trailerSound } from '../audio/trailer.js';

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
 * @param {{ behind: HTMLElement, still: boolean, sound: boolean, onClose?: () => void }} opts
 * still: the reduced-motion version; sound: start the sound (only after a user gesture, where browsers allow it)
 */
export function playTrailer({ behind, still, sound, onClose }) {
  if (current) return current;
  const caption = h('p', { class: 'trailer-caption', 'aria-live': 'polite' });
  const title = h('div', { class: 'trailer-title', hidden: true }, h('span', { 'aria-hidden': 'true' }, '🩺 '), 'Plantão');
  const canvas = h('canvas', { class: 'trailer-canvas', 'aria-hidden': 'true' });
  const skip = h('button', { type: 'button', class: 'btn trailer-skip', onclick: () => close() }, still ? 'Continuar' : 'Pular');
  const root = h('div', { class: `trailer${still ? ' still' : ''}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Trailer do Plantão' },
    canvas, h('div', { class: 'trailer-text' }, title, caption), skip);
  // a tap on the picture ends it (a click, not a pointerdown, so the tap never reaches the menu underneath)
  root.addEventListener('click', (e) => { if (!still && e.target !== skip) close(); });
  const onKey = (e) => {
    if (ignored(e)) return;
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
  const onHide = () => { if (document.hidden) close(); };
  document.addEventListener('keydown', onKey, true);
  document.addEventListener('visibilitychange', onHide);
  behind.inert = true;
  document.body.append(root);

  const scene = new Trailer(canvas, {
    still,
    onShot: (id) => { caption.textContent = CAPTIONS[id]; },
    onTitle: () => { title.hidden = false; },
    onEnd: () => close(),
  });
  if (sound && !still) trailerSound.start();
  skip.focus({ preventScroll: true });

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
