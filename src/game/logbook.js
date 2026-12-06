// The case logbook (PLT-33): every case the player has finished, with its best result, and the unit a retry plays
// it in. No DOM. The best stars per case live in the save (`state.cases`); a retry raises them (applyPractice in
// progress.js). PLT-63 (spaced review) adds a mastery state to each entry and reuses practiceUnit for its review list.
import { CASES } from '../data/cases/index.js';
import { unitOpen } from './unlocks.js';
import { UNITS, SPECIALTIES } from '../data/catalog.js';

/** A case below this many stars is "missed": tagged "Para refazer" and listed first. */
export const MASTERED_STARS = 3;

const SPEC_ORDER = Object.keys(SPECIALTIES);
const specRank = (s) => { const i = SPEC_ORDER.indexOf(s); return i < 0 ? SPEC_ORDER.length : i; };

/**
 * The finished cases, missed ones first, then by specialty (catalog order) and data order:
 * [{ id, case, stars, missed }]. Ids no longer in the game are skipped (normalize drops them already).
 */
export function logbookEntries(state) {
  const best = state.cases ?? {};
  return CASES.map((c, i) => ({ c, i }))
    .filter(({ c }) => Object.hasOwn(best, c.id))
    .map(({ c, i }) => ({ id: c.id, case: c, stars: best[c.id], missed: best[c.id] < MASTERED_STARS, i }))
    .sort((a, b) => (b.missed - a.missed) || (specRank(a.case.specialty) - specRank(b.case.specialty)) || (a.i - b.i))
    .map(({ i, ...e }) => e);
}

/** How many cases the player has finished, out of every case in the game. */
export function logbookCounts(state) {
  const best = state.cases ?? {};
  return { seen: CASES.filter((c) => Object.hasOwn(best, c.id)).length, total: CASES.length };
}

const fits = (u, c) => c.settings.includes(u.type) && u.specialties.includes(c.specialty);

/**
 * The unit a retry of case `c` plays in. The unit of the newest shift in `history` that had the case, when the
 * player still has it unlocked (level and goal, PLT-31), since a unit's type changes what tests return (a UBS defers lab results); else the
 * first unlocked unit where the case occurs; else the first where it occurs.
 */
export function practiceUnit(c, level, history = [], counts = {}) {
  const units = UNITS.filter((u) => fits(u, c));
  const open = units.filter((u) => unitOpen(u, level, counts));
  const last = history.find((e) => e.cases.some((hc) => hc.id === c.id));
  return open.find((u) => u.id === last?.unit) ?? open[0] ?? units[0] ?? null;
}
