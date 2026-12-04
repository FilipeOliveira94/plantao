// The optional 1-5 star rating of a case on the feedback screen (PLT-109): a quiet row the player can ignore.
// It knows nothing of the save; the caller stores the value. A low rating offers the "report a problem" link.
import { h } from './dom.js';

const LOW = 2;
let seq = 0;

/** value: 1-5 or null. onChange(stars | null) is called after each change. reportHref: the case's report link. */
export function ratingRow({ value, onChange, reportHref }) {
  let current = value;
  const label = h('span', { class: 'small muted', id: `rate-l-${++seq}` }, 'Avalie este caso (opcional):');
  const stars = [1, 2, 3, 4, 5].map((n) => h('button', {
    type: 'button', class: 'rate-star', 'data-stars': String(n), 'aria-label': n === 1 ? '1 estrela' : `${n} estrelas`,
    onclick: () => set(n),
  }));
  const clear = h('button', { type: 'button', class: 'btn ghost small rate-clear', onclick: () => set(null) }, 'Limpar');
  const status = h('span', { class: 'small muted rate-status', 'aria-live': 'polite' });
  const low = h('p', { class: 'small rate-low' }, 'Algo errado ou confuso neste caso? ',
    h('a', { href: reportHref, target: '_blank', rel: 'noopener noreferrer' }, 'Relate o problema'), ' (abre uma issue pública no GitHub).');
  const row = h('div', { class: 'case-rating' },
    h('div', { class: 'rate-row', role: 'group', 'aria-labelledby': label.id }, label, h('span', { class: 'rate-stars' }, stars), clear, status),
    low);

  function paint() {
    stars.forEach((b, i) => {
      const on = current !== null && i < current;
      b.classList.toggle('on', on);
      b.textContent = on ? '★' : '☆';
      b.setAttribute('aria-pressed', String(current === i + 1));
    });
    clear.hidden = current === null;
    status.textContent = current === null ? '' : `Sua avaliação: ${current} de 5`;
    low.hidden = current === null || current > LOW;
  }
  function set(n) {
    const focusClear = n === null;
    current = n;
    paint();
    onChange(n);
    // the clear button hides itself; keep the keyboard on the row
    if (focusClear) stars[0].focus();
  }
  paint();
  return row;
}
