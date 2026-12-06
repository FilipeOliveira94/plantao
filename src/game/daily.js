// The daily shift (PLT-32): one shift a day from a seed of the Brasília date, one scored attempt, a streak and a
// result to share. Pure, no DOM. The day key is the one the goals use (goals.js, periodKeys).
//
// The draw: the day's seed shuffles every unit, and the daily is the first unit in that order the player has open
// (unlocks.js), so every player with that unit open gets the same shift that day. The specialty, the cases, their
// arrival times, option order and the random event come from the day and the unit alone, never from the save.
// A future server check (PLT-46) rebuilds the same shift from dailyPlan.
import { UNITS, SPECIALTIES } from '../data/catalog.js';
import { casesFor } from '../data/cases/index.js';
import { mulberry32, PATIENTS_PER_SHIFT } from './shift.js';
import { hash, periodKeys, timeLeft } from './goals.js';
import { unitOpen } from './unlocks.js';

/** The career feature id that gates the daily (unlocks.js, FEATURE_UNLOCKS). */
export const DAILY_FEATURE = 'daily';
/** What the attempt of a day can be: under way, finished (the summary showed), or ended without finishing. */
export const DAILY_STATUSES = ['started', 'done', 'left'];
/** A patient not seen or who left, in the result's marks (0 to 3 are the case's stars). */
export const UNSEEN = -1;

/** The save's daily state before any daily: no attempt and no streak. */
export const freshDaily = () => ({ day: null, streak: { count: 0, best: 0, last: null } });

const shuffle = (arr, rnd) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/** The day's shift for a player at `level` with `counts` finished shifts per unit type: { key, unit, specialty,
 *  caseIds, seed }, or null when no unit is open. Follow-up cases are left out, so the shift never depends on
 *  earlier play. Cases are sorted by id before the shuffle, so the order of the content files does not matter. */
export function dailyPlan(key, level, counts = {}) {
  const order = shuffle(UNITS, mulberry32(hash(`daily:${key}`)));
  const unit = order.find((u) => unitOpen(u, level, counts));
  if (!unit) return null;
  const rnd = mulberry32(hash(`daily:${key}:${unit.id}`));
  const specialty = unit.specialties[Math.floor(rnd() * unit.specialties.length)];
  const pool = casesFor(specialty, unit.type).filter((c) => c.type !== 'follow_up').sort((a, b) => (a.id < b.id ? -1 : 1));
  const n = PATIENTS_PER_SHIFT[unit.type] ?? PATIENTS_PER_SHIFT.default;
  const caseIds = shuffle(pool, rnd).slice(0, n).map((c) => c.id);
  return { key, unit, specialty, caseIds, seed: hash(`daily:${key}:${unit.id}:shift`) | 0 };
}

/** The day before a day key ("2026-12-01" → "2026-11-30"). */
export function prevDay(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10);
}

/** The streak as shown on `key`: the stored count while its last finished day is that day or the one before, else 0.
 *  A pure read: nothing is written until the next finished daily. */
export function streakOf(daily, key) {
  const s = daily.streak;
  return { count: s.last === key || s.last === prevDay(key) ? s.count : 0, best: s.best };
}

/** The menu card's view of the daily at `now`: the day key, today's attempt (or null), the streak and the time left. */
export function dailyView(daily, now) {
  const key = periodKeys(now).day;
  return { key, today: daily.day?.key === key ? daily.day : null, streak: streakOf(daily, key), left: timeLeft(now).day };
}

/** Starting the day's daily uses its attempt. False when that day's attempt was already used. */
export function startDaily(daily, plan) {
  if (daily.day?.key === plan.key) return false;
  daily.day = { key: plan.key, status: 'started', unit: plan.unit.id, spec: plan.specialty, marks: [], xp: 0 };
  return true;
}

/** Leaving, discarding or replacing the daily of day `key` ends its attempt unfinished. True when it did. */
export function leaveDaily(daily, key) {
  if (daily.day?.key !== key || daily.day.status !== 'started') return false;
  daily.day.status = 'left';
  return true;
}

/** The summary of the daily of day `key`: records the result and extends the streak. A day counts once, and the
 *  streak goes on only when the day is right after the last finished one. True when it recorded. */
export function finishDaily(daily, key, marks, xp) {
  if (daily.day?.key !== key || daily.day.status !== 'started') return false;
  Object.assign(daily.day, { status: 'done', marks: [...marks], xp });
  const s = daily.streak;
  if (s.last !== key) {
    s.count = s.last === prevDay(key) ? s.count + 1 : 1;
    s.last = key;
    s.best = Math.max(s.best, s.count);
  }
  return true;
}

/** One mark per patient in arrival order: the case's stars, or UNSEEN for a patient not seen or who left. */
export function shiftMarks(shift) {
  return shift.encounters.map((e) => shift.results.find((r) => r.enc === e)?.result.stars ?? UNSEEN);
}

const markText = (m) => (m === UNSEEN ? '✖️' : m === 0 ? '—' : '⭐'.repeat(m));

/** The result to share, in pt-BR and without a link or case names. `day` is a finished attempt; `streak` the count. */
export function shareText(day, streak) {
  const unit = UNITS.find((u) => u.id === day.unit);
  const [y, m, d] = day.key.split('-');
  return [
    `Plantão do dia · ${d}/${m}/${y}`,
    `${unit?.name ?? day.unit} · ${SPECIALTIES[day.spec]?.label ?? day.spec}`,
    day.marks.map(markText).join(' '),
    `+${day.xp} XP · 🔥 ${streak} ${streak === 1 ? 'dia seguido' : 'dias seguidos'}`,
  ].join('\n');
}
