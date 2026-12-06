// What the career opens (PLT-31): every level unlocks a unit or a feature, and some units also ask for a goal
// (finished shifts at a type of unit). One rule for "open", used by the menu, the career screen, the goals and the
// logbook. Pure: takes the level and the save's shift counts (`counters.shiftsByType`), never the DOM.
import { UNITS } from '../data/catalog.js';

// Features the career opens. Each: { id, level, label }. The daily shift (PLT-32) adds its row at level 2 when it
// lands, so the career screen never lists a feature the game does not have yet.
export const FEATURE_UNLOCKS = [];

// how a goal names each unit type ("Conclua 3 plantões em UPA")
const AT_TYPE = { ubs: 'em UBS', upa: 'em UPA', hospital: 'em hospital', picu: 'na UTI Pediátrica' };

/** Finished shifts toward a unit's goal, capped at its target; null when the unit has no goal. */
export function unitGoal(unit, counts = {}) {
  if (!unit.goal) return null;
  const done = Math.min(unit.goal.shifts, counts[unit.goal.unitType] ?? 0);
  return { done, target: unit.goal.shifts, met: done >= unit.goal.shifts };
}

/** The goal in the player's words, e.g. "Conclua 3 plantões em UPA". */
export const goalLabel = (goal) => `Conclua ${goal.shifts} plantões ${AT_TYPE[goal.unitType]}`;

/** Whether the player has a unit: its level, and its goal when it has one. */
export const unitOpen = (unit, level, counts = {}) => level >= unit.unlockLevel && (unitGoal(unit, counts)?.met ?? true);

/** The units the player has, in catalog order. */
export const openUnits = (level, counts = {}) => UNITS.filter((u) => unitOpen(u, level, counts));

/** What opened between two moments (a shift's start and its end): units and features, for the summary. */
export function newlyOpen(before, after) {
  const was = new Set(openUnits(before.level, before.counts).map((u) => u.id));
  return {
    units: openUnits(after.level, after.counts).filter((u) => !was.has(u.id)),
    features: FEATURE_UNLOCKS.filter((f) => f.level > before.level && f.level <= after.level),
  };
}

/** Whether a feature from FEATURE_UNLOCKS is open at `level`; a feature not in the list is always open. */
export const featureOpen = (id, level) => level >= (FEATURE_UNLOCKS.find((f) => f.id === id)?.level ?? 1);

/** People served, in pt-BR: "9 mil pessoas", "1,2 milhão de pessoas", "6 milhões de pessoas". */
export function reachLabel(n) {
  if (n >= 1_000_000) {
    const m = (n / 1_000_000).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
    return `${m} ${n < 2_000_000 ? 'milhão' : 'milhões'} de pessoas`;
  }
  if (n >= 1000) return `${Math.round(n / 1000).toLocaleString('pt-BR')} mil pessoas`;
  return `${n} pessoas`;
}
