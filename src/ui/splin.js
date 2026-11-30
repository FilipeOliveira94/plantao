// Splins on screen (P2-20): a small faceted pastel gem, original art drawn here as inline SVG. Its colors are
// tokens in styles.css (--splin-*), so the markup holds no raw color. The rules are in game/shift.js.
import { h } from './dom.js';

// a round brilliant cut seen from above (P2-20 feedback): an octagonal table, a ring of facets lit from the top
// left, and a round girdle: 8 crown facets between the table (radius 3.4) and the girdle (radius 7).
const GEM = `<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
  <circle class="g-girdle" cx="8" cy="8" r="7"/>
  <polygon class="g-mid" points="8,1 9.3,4.86 12.95,3.05"/>
  <polygon class="g-light" points="9.3,4.86 12.95,3.05 11.14,6.7"/>
  <polygon class="g-dark" points="12.95,3.05 11.14,6.7 15,8"/>
  <polygon class="g-mid" points="11.14,6.7 15,8 11.14,9.3"/>
  <polygon class="g-dark" points="15,8 11.14,9.3 12.95,12.95"/>
  <polygon class="g-dark" points="11.14,9.3 12.95,12.95 9.3,11.14"/>
  <polygon class="g-dark" points="12.95,12.95 9.3,11.14 8,15"/>
  <polygon class="g-mid" points="9.3,11.14 8,15 6.7,11.14"/>
  <polygon class="g-mid" points="8,15 6.7,11.14 3.05,12.95"/>
  <polygon class="g-dark" points="6.7,11.14 3.05,12.95 4.86,9.3"/>
  <polygon class="g-mid" points="3.05,12.95 4.86,9.3 1,8"/>
  <polygon class="g-light" points="4.86,9.3 1,8 4.86,6.7"/>
  <polygon class="g-light" points="1,8 4.86,6.7 3.05,3.05"/>
  <polygon class="g-light" points="4.86,6.7 3.05,3.05 6.7,4.86"/>
  <polygon class="g-light" points="3.05,3.05 6.7,4.86 8,1"/>
  <polygon class="g-light" points="6.7,4.86 8,1 9.3,4.86"/>
  <polygon class="g-table" points="9.3,4.86 11.14,6.7 11.14,9.3 9.3,11.14 6.7,11.14 4.86,9.3 4.86,6.7 6.7,4.86"/>
  <path class="g-shine" d="M5.6 6.4 L7.4 5.2 L6.5 7.6 Z"/>
  <circle class="g-edge" cx="8" cy="8" r="7"/>
</svg>`;

/** One gem; `empty` draws the spent outline. */
export function splinGem({ empty = false, cls = '' } = {}) {
  const el = h('span', { class: `splin${empty ? ' empty' : ''}${cls ? ` ${cls}` : ''}` });
  el.innerHTML = GEM; // static markup, no player or case text
  return el;
}

/**
 * The top bar's Splins: `left` full gems of `max`. `fx` animates the gems that just changed:
 * { kind: 'lost' | 'harmful' | 'gained', from, to } marks gems from index `from` up to `to` (exclusive).
 * With `onclick` the meter is a button that opens the Splins details (click, tap, or Tab and Enter).
 */
export function splinMeter(left, max, fx = null, onclick = null) {
  const gems = Array.from({ length: max }, (_, i) => {
    const changed = fx && i >= fx.from && i < fx.to;
    return splinGem({ empty: i >= left, cls: changed ? `fx-${fx.kind === 'gained' ? 'gain' : 'loss'}` : '' });
  });
  const cls = `chip splins${left <= 1 ? ' low' : ''}${fx?.kind === 'harmful' ? ' fx-harmful' : ''}`;
  const label = `Splins: ${left} de ${max}`;
  if (!onclick) return h('span', { class: cls, role: 'img', 'aria-label': label, title: SPLIN_HINT }, gems);
  return h('button', {
    type: 'button', class: cls, 'data-focus': 'splins', 'aria-haspopup': 'dialog',
    'aria-label': label, title: `${SPLIN_HINT} Clique para ver os detalhes.`, onclick,
  }, gems);
}

export const SPLIN_HINT = 'Splins: um caso errado ou um paciente que vai embora sem atendimento custa um; um caso certo devolve um. Em 0, a coordenação assume o plantão.';
