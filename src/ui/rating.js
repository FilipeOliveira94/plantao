// The optional 1-5 star rating of a case on the feedback screen (PLT-109): a quiet row the player can ignore.
// It knows nothing of the save; the caller stores each change. A case rated before shows its latest rating with
// "Mudar"; a new rating adds a line to the case's history. A low rating points at the existing report link.
import { h } from './dom.js';

const LOW = 2;
let seq = 0;

const dayLabel = (at) => at.split('-').reverse().join('/');
const starText = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);

/**
 * past: the case's latest rating { stars, at } or null.
 * onChange(stars | null, replace): stars null removes the line this screen added; replace: this screen already
 * added a line, which the new value takes the place of.
 * report: the existing "report a problem" element, highlighted while the rating is low.
 */
export function ratingRow({ past, onChange, report }) {
  let added = null; // the value this screen saved, or null
  let editing = !past;
  const label = h('span', { class: 'small muted', id: `rate-l-${++seq}` }, 'Avalie este caso (opcional):');
  const stars = [1, 2, 3, 4, 5].map((n) => h('button', {
    type: 'button', class: 'rate-star', 'data-stars': String(n), 'aria-label': n === 1 ? '1 estrela' : `${n} estrelas`,
    onclick: () => set(n),
  }));
  const starRow = h('span', { class: 'rate-stars' }, stars);
  const shown = h('span', { class: 'rate-shown', 'aria-hidden': 'true' });
  const change = h('button', { type: 'button', class: 'btn ghost small rate-change', onclick: () => { editing = true; paint(); stars[0].focus(); } }, 'Mudar');
  const clear = h('button', { type: 'button', class: 'btn ghost small rate-clear', onclick: () => set(null) }, 'Limpar');
  const status = h('span', { class: 'small muted rate-status', 'aria-live': 'polite' });
  const low = h('p', { class: 'small rate-low' }, 'Algo errado ou confuso neste caso? Use o link abaixo para relatar.');
  const row = h('div', { class: 'case-rating' },
    h('div', { class: 'rate-row', role: 'group', 'aria-labelledby': label.id }, label, shown, starRow, change, clear, status),
    low);

  function paint() {
    const value = added ?? (editing ? null : past?.stars ?? null);
    stars.forEach((b, i) => {
      const on = value !== null && i < value;
      b.classList.toggle('on', on);
      b.textContent = on ? '★' : '☆';
      b.setAttribute('aria-pressed', String(value === i + 1));
    });
    starRow.hidden = !editing;
    shown.hidden = editing;
    shown.textContent = past ? starText(past.stars) : '';
    change.hidden = editing;
    clear.hidden = added === null;
    status.textContent = added !== null ? `Sua avaliação: ${added} de 5`
      : !editing ? `Sua avaliação: ${past.stars} de 5 · em ${dayLabel(past.at)}` : '';
    // only a rating given on this screen points at the report link, not a past one shown again
    const isLow = added !== null && added <= LOW;
    low.hidden = !isLow;
    report?.classList.toggle('highlight', isLow);
  }
  function set(n) {
    onChange(n, added !== null);
    added = n;
    // after "Limpar" a rated case goes back to its past rating; keep the keyboard on the row
    if (n === null) editing = !past;
    paint();
    if (n === null) (editing ? stars[0] : change).focus();
  }
  paint();
  return row;
}
