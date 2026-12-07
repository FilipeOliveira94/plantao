// Daily and weekly goals (PLT-62). Three goals a day and one a week, drawn from a seed of the date in Brasília
// time, so every player with the same unlocked units gets the same goals. The day's and the week's goals are
// fixed when the player first sees them (state.goals); progress is read from the shift history (P3-20), and a
// goal pays its XP once, at the end of the shift that completes it.
import { UNITS, SPECIALTIES } from '../data/catalog.js';
import { mulberry32 } from './shift.js';
import { openUnits } from './unlocks.js';

// A good shift earns about 850 XP (progress.js, LEVELS): the three daily goals together pay about one good
// shift and the weekly goal about two.
export const DAILY_XP = 285;
export const WEEKLY_XP = 1700;
export const DAILY_COUNT = 3;
export const GOAL_ID = /^[a-z0-9-]{1,32}$/;
export const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;
export const WEEK_KEY = /^\d{4}-W\d{2}$/;

// One time zone for everyone, so the goals change at the same moment for every player. Brazil has had no
// daylight saving since 2019; the arithmetic below assumes a fixed offset.
const TZ = 'America/Sao_Paulo';
const DAY_MS = 86_400_000;
const fmt = new Intl.DateTimeFormat('en-US', {
  timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
});
const pad = (n) => String(n).padStart(2, '0');

/** The Brasília wall clock of `date`, with the ISO weekday (Monday 0 … Sunday 6). */
function brasilia(date) {
  const o = {};
  for (const p of fmt.formatToParts(date)) o[p.type] = p.value;
  const y = +o.year, m = +o.month, d = +o.day;
  const weekday = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
  return { y, m, d, h: +o.hour % 24, mi: +o.minute, s: +o.second, weekday };
}

/** The day key ("2026-12-04") and ISO week key ("2026-W49") of `date` in Brasília time. */
export function periodKeys(date) {
  const b = brasilia(date);
  const thursday = new Date(Date.UTC(b.y, b.m - 1, b.d + 3 - b.weekday));
  const isoYear = thursday.getUTCFullYear();
  const week = Math.ceil(((thursday - Date.UTC(isoYear, 0, 1)) / DAY_MS + 1) / 7);
  return { day: `${b.y}-${pad(b.m)}-${pad(b.d)}`, week: `${isoYear}-W${pad(week)}` };
}

/** Milliseconds until the day's goals and the week's goal change (Brasília midnight; the week on Monday). */
export function timeLeft(date) {
  const b = brasilia(date);
  const day = DAY_MS - (((b.h * 60 + b.mi) * 60 + b.s) * 1000 + date.getUTCMilliseconds());
  return { day, week: day + (6 - b.weekday) * DAY_MS };
}

/** "5 h 12 min", "3 d 4 h" or "8 min": the time left shown on the menu. */
export function leftLabel(ms) {
  const min = Math.max(1, Math.ceil(ms / 60_000));
  const d = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60), m = min % 60;
  if (d) return `${d} d ${h} h`;
  if (h) return `${h} h ${m} min`;
  return `${m} min`;
}

// ---- the pool -----------------------------------------------------------------------------------------------
// A goal: id, period ('day' or 'week'), family (two daily goals never share one, so the three fit in two shifts),
// label, target, `need` (what the player's unlocked units must offer) and count(entries) over history entries.
// A goal about finishing a shift needs one the coordinator did not take over (P2-20); a shift-wide goal also needs
// every patient seen, as the shift-wide badges do. Case goals count the finished cases of any shift.
const typeOf = (e) => UNITS.find((u) => u.id === e.unit)?.type;
const cases = (es, f) => es.reduce((n, e) => n + e.cases.filter(f).length, 0);
const ended = (e) => !e.out;
const full = (e) => ended(e) && e.unseen === 0 && e.cases.length > 0;
const UNIT_WHERE = { ubs: 'numa UBS', upa: 'numa UPA', hospital: 'num hospital', picu: 'na UTI Pediátrica' };

const POOL = [
  ...Object.entries(UNIT_WHERE).map(([type, where]) => ({
    id: `unit-${type}`, period: 'day', family: 'unit', label: `Termine um plantão ${where}`, target: 1, need: { unitType: type },
    count: (es) => es.filter((e) => ended(e) && typeOf(e) === type).length,
  })),
  ...Object.keys(SPECIALTIES).map((spec) => ({
    id: `stars-${spec}`, period: 'day', family: 'spec', label: `3 estrelas num caso de ${SPECIALTIES[spec].label}`, target: 1, need: { specs: [spec] },
    count: (es) => cases(es.filter((e) => e.spec === spec), (c) => c.stars === 3),
  })),
  { id: 'clean-tests', period: 'day', family: 'shift', label: 'Um plantão sem exame desnecessário, com todos atendidos', target: 1,
    count: (es) => es.filter((e) => full(e) && e.cases.every((c) => c.unn === 0)).length },
  { id: 'no-harm', period: 'day', family: 'shift', label: 'Um plantão sem conduta danosa, com todos atendidos', target: 1,
    count: (es) => es.filter((e) => full(e) && e.cases.every((c) => !c.harm)).length },
  { id: 'all-seen', period: 'day', family: 'shift', label: 'Atenda todos os pacientes de um plantão', target: 1,
    count: (es) => es.filter(full).length },
  { id: 'dx-4', period: 'day', family: 'count', label: 'Acerte 4 diagnósticos', target: 4, count: (es) => cases(es, (c) => c.dxOk) },
  { id: 'stars-3x3', period: 'day', family: 'count', label: '3 estrelas em 3 casos', target: 3, count: (es) => cases(es, (c) => c.stars === 3) },

  { id: 'w-shifts-5', period: 'week', family: 'week', label: 'Conclua 5 plantões', target: 5, count: (es) => es.filter(ended).length },
  { id: 'w-stars-10', period: 'week', family: 'week', label: '3 estrelas em 10 casos', target: 10, count: (es) => cases(es, (c) => c.stars === 3) },
  { id: 'w-dx-15', period: 'week', family: 'week', label: 'Acerte 15 diagnósticos', target: 15, count: (es) => cases(es, (c) => c.dxOk) },
  { id: 'w-specs', period: 'week', family: 'week', target: 2, need: { specs: ['internal-medicine', 'pediatrics'] },
    label: `Dê plantão em ${SPECIALTIES['internal-medicine'].label} e em ${SPECIALTIES.pediatrics.label}`,
    count: (es) => new Set(es.map((e) => e.spec).filter((s) => s === 'internal-medicine' || s === 'pediatrics')).size },
  { id: 'w-perfect', period: 'week', family: 'week', label: 'Um plantão com 3 estrelas em todos os pacientes, com todos atendidos', target: 1,
    count: (es) => es.filter((e) => full(e) && e.cases.every((c) => c.stars === 3)).length },
  { id: 'w-units-3', period: 'week', family: 'week', label: 'Dê plantão em 3 unidades diferentes', target: 3, need: { units: 3 },
    count: (es) => new Set(es.map((e) => e.unit)).size },
  { id: 'w-picu-2', period: 'week', family: 'week', label: 'Dois plantões na UTI Pediátrica', target: 2, need: { unitType: 'picu' },
    count: (es) => es.filter((e) => ended(e) && typeOf(e) === 'picu').length },
];

export const GOALS = Object.fromEntries(POOL.map((g) => [g.id, g]));

/** Whether a player at `level`, with `counts` finished shifts per unit type (unit goals, PLT-31), has the units and
 *  specialties a goal needs. */
export function goalAvailable(goal, level, counts = {}) {
  const open = openUnits(level, counts);
  const n = goal.need ?? {};
  if (n.unitType && !open.some((u) => u.type === n.unitType)) return false;
  if (n.specs && !n.specs.every((s) => open.some((u) => u.specialties.includes(s)))) return false;
  if (n.units && open.length < n.units) return false;
  return true;
}

/** FNV-1a, so a date key turns into the same seed everywhere (also the daily shift's draw, PLT-32). */
export function hash(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}

/** The goal ids drawn for a period key for the units a player has: `count` goals of different families, the same
 *  for every player with the same units. */
export function drawGoals(period, key, level, { counts = {}, count = period === 'day' ? DAILY_COUNT : 1 } = {}) {
  const pool = POOL.filter((g) => g.period === period && goalAvailable(g, level, counts));
  const rnd = mulberry32(hash(`${period}:${key}`));
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const picked = [];
  for (const g of pool) {
    if (picked.length === count) break;
    if (!picked.some((p) => p.family === g.family)) picked.push(g);
  }
  return picked.map((g) => g.id);
}

/** Draws the day's and the week's goals when their period changed, at the player's level now. True when it drew. */
export function ensureGoals(state, now, level) {
  const keys = periodKeys(now);
  let changed = false;
  for (const period of ['day', 'week']) {
    if (state.goals[period]?.key === keys[period]) continue;
    state.goals[period] = { key: keys[period], ids: drawGoals(period, keys[period], level, { counts: state.counters?.shiftsByType }), paid: [] };
    changed = true;
  }
  return changed;
}

const xpOf = (goal) => (goal.period === 'day' ? DAILY_XP : WEEKLY_XP);

/** The history entries of the current period (the shift counts for the day and week in which it ended). */
function entriesIn(state, period, key) {
  return (state.history ?? []).filter((e) => periodKeys(new Date(e.at))[period] === key);
}

/** What the menu shows: each period's goals with their progress, and the time left. Call ensureGoals first. */
export function goalProgress(state, now) {
  const left = timeLeft(now);
  const out = {};
  for (const period of ['day', 'week']) {
    const g = state.goals[period];
    const es = g ? entriesIn(state, period, g.key) : [];
    out[period] = {
      left: left[period],
      items: (g?.ids ?? []).filter((id) => GOALS[id]).map((id) => {
        const goal = GOALS[id];
        return { id, label: goal.label, target: goal.target, count: Math.min(goal.target, goal.count(es)), done: g.paid.includes(id), xp: xpOf(goal) };
      }),
    };
  }
  return out;
}

/** At the end of a shift (after recordShift): pays each goal of the current periods that is now met and not yet
 *  paid. Adds the XP to the save and returns the goals paid, in order (day first). */
export function payGoals(state, now, level) {
  ensureGoals(state, now, level);
  const paid = [];
  for (const period of ['day', 'week']) {
    const g = state.goals[period];
    const es = entriesIn(state, period, g.key);
    for (const id of g.ids) {
      const goal = GOALS[id];
      if (!goal || g.paid.includes(id) || goal.count(es) < goal.target) continue;
      g.paid.push(id);
      state.xp += xpOf(goal);
      paid.push({ id, period, label: goal.label, xp: xpOf(goal) });
    }
  }
  return paid;
}
