// Difficulty follows the career title (PLT-35): no separate mode. Pure rules, no DOM; main.js reads them.
// The tier is fixed when a shift starts (XP grows after every patient, so the title can change mid-shift) and is
// saved with the shift, so a resumed shift keeps it.

/**
 * @typedef {object} Tier
 * @property {string} id
 * @property {string} icon
 * @property {string} label short pt-BR name shown to the player
 * @property {number} fromLevel first level (1-based) of the tier
 * @property {'all'|'board'|'none'} hints which next-step highlights show: every one, board steps only, or none
 * @property {number} budget factor on the consultation target (time-critical windows never change)
 * @property {'recommended'|'optional'|null} preceptor preceptor review: on by default, off by default, not offered
 */

/** @type {Record<string, Tier>} */
export const TIERS = {
  supervised: { id: 'supervised', icon: '🧑‍🏫', label: 'Supervisionado(a)', fromLevel: 1, hints: 'all', budget: 1.25, preceptor: 'recommended' },
  resident: { id: 'resident', icon: '🩺', label: 'Residente', fromLevel: 3, hints: 'board', budget: 1, preceptor: 'optional' },
  attending: { id: 'attending', icon: '⭐', label: 'Assistente', fromLevel: 8, hints: 'none', budget: 0.85, preceptor: null },
};
export const TIER_IDS = Object.keys(TIERS);
const ORDER = [TIERS.attending, TIERS.resident, TIERS.supervised];

/** Tier for a 1-based career level: Acadêmico(a) and Interno(a) supervised, R1–R5 resident, Assistente and up attending. */
export const tierFor = (level) => ORDER.find((t) => level >= t.fromLevel) ?? TIERS.supervised;

// Steps the board shows outside the chart: calling, results, the end of the shift and every overlay's button.
// A resident keeps these; the steps inside the chart (tabs, reassess, hypothesis, decide, finish, wait) go.
const BOARD_STEPS = new Set(['continue', 'summary-menu', 'feedback-next', 'finish-confirm', 'event-ok', 'attend', 'later', 'end-shift', 'call', 'wait-next']);

/** The next step to highlight for a tier: `step` from nextStep, or null when the tier does not show it. */
export function hintFor(step, tier) {
  if (step == null || !tier || tier.hints === 'all') return step;
  if (tier.hints === 'board') return BOARD_STEPS.has(step) ? step : null;
  return null;
}

/** Whether the preceptor reviews the plan: the player's saved choice (`setting`: true, false or undefined) or the
 *  tier's default. Never for a tier without a preceptor. */
export function preceptorOn(tier, setting) {
  if (!tier?.preceptor) return false;
  return typeof setting === 'boolean' ? setting : tier.preceptor === 'recommended';
}

/** The consultation-time change of a tier as the player reads it ("25% mais tempo de consulta"). */
export function budgetText(tier) {
  const pct = Math.round((tier.budget - 1) * 100);
  if (pct === 0) return 'tempo de consulta padrão';
  return pct > 0 ? `${pct}% mais tempo de consulta` : `${-pct}% menos tempo de consulta`;
}

const HINT_TEXT = { all: 'destaque do próximo passo em tudo', board: 'destaque só fora do prontuário', none: 'sem destaque do próximo passo' };
const PRECEPTOR_TEXT = { recommended: 'preceptoria revisa a conduta (recomendado)', optional: 'preceptoria opcional' };

/** One-line summary of what a tier changes, in pt-BR. */
export function tierSummary(tier) {
  return [budgetText(tier), HINT_TEXT[tier.hints], PRECEPTOR_TEXT[tier.preceptor] ?? 'sem preceptoria'].join(' · ');
}

/** What changes going from tier `from` to tier `to`, as pt-BR lines; empty when the tier is the same. */
export function tierChange(from, to) {
  if (!from || !to || from.id === to.id) return [];
  const lines = [];
  if (from.budget !== to.budget) lines.push(`Tempo de consulta: ${budgetText(from)} → ${budgetText(to)}`);
  if (from.hints !== to.hints) lines.push(`Dicas: ${HINT_TEXT[from.hints]} → ${HINT_TEXT[to.hints]}`);
  if (from.preceptor !== to.preceptor) lines.push(`Preceptoria: ${PRECEPTOR_TEXT[from.preceptor] ?? 'sem preceptoria'} → ${PRECEPTOR_TEXT[to.preceptor] ?? 'sem preceptoria'}`);
  return lines;
}

/**
 * What the preceptor does when the player confirms a plan: 'stop' sends a harmful conduct back once per patient,
 * 'warned' confirms a harmful conduct already stopped once, 'signed' signs any other plan, null when no review.
 * Only the case's `harmful` flags decide: the preceptor adds no medical text of its own.
 */
export function preceptorReview({ on, harmful, stopped }) {
  if (!on) return null;
  if (!harmful) return 'signed';
  return stopped ? 'warned' : 'stop';
}
