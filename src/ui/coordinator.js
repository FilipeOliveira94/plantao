// The unit coordinator's walk-out (P2-20): Claudio's card when the shift's Splins run out. Original art drawn here
// as inline SVG; its colors are tokens in styles.css (--claudio-*). The alert marks pulse unless motion is reduced
// (the .reduce-motion rules in styles.css stop every animation).
import { h } from './dom.js';
import { popup } from './popup.js';

/** Claudio's words, exactly as the issue (#164) gives them. */
export const COORDINATOR_TEXT = 'Avaliando os casos conduzidos por você no plantão, observei que foram cometidos lapsos de conduta além do adequado. Por este motivo, solicito cobertura imediata para o seu plantão e assumirei suas funções a partir de agora.';

// a coordinator in shirt and tie with a badge and a clipboard, two alert marks beside his head
const FIGURE = `<svg viewBox="0 0 80 88" aria-hidden="true" focusable="false">
  <g class="c-alert c-alert-l"><path class="c-mark" d="M10 10 L16 10 L14.5 30 L11.5 30 Z"/><circle class="c-mark" cx="13" cy="36" r="2.6"/></g>
  <g class="c-alert c-alert-r"><path class="c-mark" d="M64 6 L70 6 L68.5 26 L65.5 26 Z"/><circle class="c-mark" cx="67" cy="32" r="2.6"/></g>
  <path class="c-shirt" d="M16 88 C16 66 24 58 40 58 C56 58 64 66 64 88 Z"/>
  <path class="c-collar" d="M33 58 L40 66 L47 58 Z"/>
  <path class="c-tie" d="M38 64 L42 64 L44 80 L40 84 L36 80 Z"/>
  <rect class="c-badge" x="47" y="66" width="10" height="7" rx="1"/>
  <rect class="c-neck" x="35" y="50" width="10" height="9"/>
  <ellipse class="c-skin" cx="40" cy="36" rx="14" ry="16"/>
  <path class="c-hair" d="M26 34 C25 20 33 16 40 16 C48 16 55 20 54 34 C52 26 47 23 40 23 C33 23 28 26 26 34 Z"/>
  <rect class="c-glass" x="30" y="33" width="8" height="6" rx="1.5"/>
  <rect class="c-glass" x="42" y="33" width="8" height="6" rx="1.5"/>
  <path class="c-line" d="M38 36 L42 36"/>
  <path class="c-brow" d="M30 30 L37 31.5 M50 30 L43 31.5"/>
  <path class="c-line" d="M35 46 L45 46"/>
  <rect class="c-board" x="8" y="62" width="16" height="22" rx="1.5" transform="rotate(-8 16 73)"/>
  <rect class="c-paper" x="10.5" y="66" width="11" height="15" transform="rotate(-8 16 73)"/>
</svg>`;

/**
 * Shows the coordinator's blocking card. `onLeave` runs once when it closes, by its button or Escape: the shift ends.
 * `sound()` plays its alert (the caller's sfx, which respects mute).
 */
export function showCoordinator({ onLeave, sound } = {}) {
  const art = h('div', { class: 'coordinator-art' });
  art.innerHTML = FIGURE; // static markup, no player or case text
  let left = false;
  const leave = () => { if (!left) { left = true; onLeave?.(); } };
  sound?.();
  return popup(h('div', { class: 'coordinator-body' },
    art,
    h('div', {},
      h('span', { class: 'event-tag coordinator-tag' }, '🚨 Coordenação da unidade'),
      h('p', { class: 'coordinator-name' }, h('b', {}, 'Claudio'), ', coordenador da unidade'),
      h('p', { class: 'coordinator-text' }, `“${COORDINATOR_TEXT}”`),
      h('p', { class: 'small muted' }, 'Seus Splins acabaram: a coordenação assumiu o plantão.')),
  ), {
    blocking: true,
    className: 'coordinator',
    label: 'Coordenação da unidade',
    actions: [{ label: 'Deixar o plantão', primary: true }],
    onClose: leave,
  });
}
