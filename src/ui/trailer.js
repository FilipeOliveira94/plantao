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
// keys that never end it on their own: modifiers pressed as part of a shortcut
const IGNORED_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'AltGraph', 'CapsLock']);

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
    if (IGNORED_KEYS.has(e.key)) return;
    // the key is used up here: a Space or Enter must not also press the menu button that gets the focus back
    e.preventDefault(); e.stopPropagation();
    close();
  };
  document.addEventListener('keydown', onKey, true);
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
    root.remove();
    behind.inert = false;
    onClose?.();
  }
  const handle = { close, scene, root };
  current = handle;
  return handle;
}
