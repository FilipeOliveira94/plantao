// Instant reward (P2-17): a short reveal on the feedback card of a right answer, and on the shift summary's
// badges and level-up. The card is built with its final text, so screen readers and tests read the end state;
// the reveal only hides the marked items and shows them in turn, each with its sound.
//   .rv            an item to reveal, in DOM order
//   data-sfx       the sound played when it shows: a name in audio/sfx.js, optionally "name:arg" (star:2)
//   data-gap       ms before it shows, counted from the previous item (default DEFAULT_GAP)
//   data-count     a number in the element's text that counts up from 0 during the reveal
// A click, tap or key on the card skips to the end. No imports: the caller passes the motion and sound switches.

export const DEFAULT_GAP = 200;
// the last item's pop finishes before the reveal ends
const TAIL = 400;

/** When each item shows, in ms from the start: items in order, each `gap` after the one before. */
export function revealTimes(items) {
  let at = 0;
  return items.map((it) => {
    at += Number.isFinite(it.gap) ? it.gap : DEFAULT_GAP;
    return { at, sound: it.sound || null };
  });
}

/** Splits "name:arg" into the sound's name and its numeric argument. */
export function parseSound(s) {
  const [name, arg] = String(s).split(':');
  return { name, arg: arg == null ? undefined : Number(arg) };
}

/**
 * Plays the reveal inside `root`. With `reduced` (or nothing marked) the end state shows at once and no sound plays.
 * `play(sound)` plays an item's data-sfx. Returns finish(), which skips to the end state and stops the
 * pending sounds; call it when the card closes.
 */
export function playReveal(root, { reduced = false, play } = {}) {
  const items = [...root.querySelectorAll('.rv')];
  const counters = [...root.querySelectorAll('[data-count]')];
  for (const el of counters) el.dataset.final = el.textContent;
  const timers = [];
  let raf = 0;
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    timers.forEach(clearTimeout);
    cancelAnimationFrame(raf);
    root.removeEventListener('pointerdown', finish);
    root.removeEventListener('keydown', finish);
    root.classList.remove('revealing');
    for (const el of items) el.classList.add('shown');
    for (const el of counters) el.textContent = el.dataset.final;
  };
  if (reduced || !items.length) { finish(); return finish; }

  root.classList.add('revealing');
  const times = revealTimes(items.map((el) => ({ sound: el.dataset.sfx, gap: el.dataset.gap == null ? NaN : Number(el.dataset.gap) })));
  times.forEach(({ at, sound }, i) => timers.push(setTimeout(() => {
    items[i].classList.add('shown');
    if (sound) play?.(sound);
  }, at)));
  const end = times.at(-1).at;
  timers.push(setTimeout(finish, end + TAIL));

  // counters run from 0 to their value over the whole reveal
  const t0 = performance.now();
  const tick = (t) => {
    const k = Math.min(1, Math.max(0, (t - t0) / end));
    for (const el of counters) el.textContent = el.dataset.final.replace(/\d+/, String(Math.round(Number(el.dataset.count) * k)));
    if (k < 1 && !done) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  root.addEventListener('pointerdown', finish);
  root.addEventListener('keydown', finish);
  return finish;
}
