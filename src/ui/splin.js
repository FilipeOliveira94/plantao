// Splins on screen (P2-20): a small faceted pastel gem, original art drawn here as inline SVG. Its colors are
// tokens in styles.css (--splin-*), so the markup holds no raw color. The rules are in game/shift.js.
import { h } from './dom.js';

// a cut gem seen from the side: table and crown on top, the pavilion narrowing to the point below
const GEM = `<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
  <polygon class="g-crown" points="4,2 12,2 15,6 1,6"/>
  <polygon class="g-crown-l" points="4,2 6,6 1,6"/>
  <polygon class="g-crown-r" points="12,2 15,6 10,6"/>
  <polygon class="g-pav-l" points="1,6 6,6 8,15"/>
  <polygon class="g-pav" points="6,6 10,6 8,15"/>
  <polygon class="g-pav-r" points="10,6 15,6 8,15"/>
  <polygon class="g-shine" points="5,3 7.5,3 6.2,5"/>
  <polygon class="g-edge" points="4,2 12,2 15,6 8,15 1,6"/>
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
 */
export function splinMeter(left, max, fx = null) {
  const gems = Array.from({ length: max }, (_, i) => {
    const changed = fx && i >= fx.from && i < fx.to;
    return splinGem({ empty: i >= left, cls: changed ? `fx-${fx.kind === 'gained' ? 'gain' : 'loss'}` : '' });
  });
  return h('span', {
    class: `chip splins${left <= 1 ? ' low' : ''}${fx?.kind === 'harmful' ? ' fx-harmful' : ''}`,
    role: 'img',
    'aria-label': `Splins: ${left} de ${max}`,
    title: 'Splins: um caso errado ou um paciente que vai embora sem atendimento custa um; um caso certo devolve um. Em 0, a coordenação assume o plantão.',
  }, gems);
}
