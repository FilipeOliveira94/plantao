// Persistent progression: XP, levels, achievements, unlocks.
// The save is versioned: load() migrates older saves, and an imported save is untrusted input.
import { UNITS } from '../data/catalog.js';
import { CASES } from '../data/cases/index.js';
import { satisfactionXp } from './shift.js';
import { worsenedCase } from './deterioration.js';
import { namedCase, validDraw } from './names.js';
import { BUILD } from '../build-info.js';
import { validSnapshot } from './shift-save.js';
import { latestVersion, VERSION_RE } from './changelog.js';
import { GOALS, GOAL_ID, DAY_KEY, WEEK_KEY, DAILY_COUNT } from './goals.js';
import { freshDaily, DAILY_STATUSES, UNSEEN } from './daily.js';
import { unitGoal, FEATURE_UNLOCKS } from './unlocks.js';

// The key keeps its historical name; the schema version lives in the save's `version` field.
// The dev build of main shares the release's origin (P0-08), so it keeps its progress under its own key.
export const saveKey = (channel) => (channel === 'dev' ? 'plantao.dev.save.v1' : 'plantao.save.v1');
const KEY = saveKey(BUILD.channel);
const APP = 'plantao';
export const SAVE_VERSION = 9;
// a full save with HISTORY_MAX shifts stays well under this (tools/test-history.mjs checks a worst case)
export const MAX_IMPORT_BYTES = 128 * 1024;
// the shift history (P3-20) keeps the last this many finished shifts, newest first
export const HISTORY_MAX = 50;

const MAX_COUNT = 10_000_000;
const MAX_CASES = 500;
const MAX_STATES = 27;
const MAX_NAME = 40;
const CASE_ID = /^[a-z0-9-]{1,64}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
export const RATINGS_PER_CASE = 10;
const UF = /^[A-Z]{2}$/;
const KNOWN_CASES = new Set(CASES.map((c) => c.id));
const CASE_BY_ID = new Map(CASES.map((c) => [c.id, c]));
const KNOWN_UFS = new Set(UNITS.map((u) => u.uf));
const KNOWN_UNITS = new Set(UNITS.map((u) => u.id));
const UNIT_TYPE_OF = new Map(UNITS.map((u) => [u.id, u.type]));
const KNOWN_TYPES = new Set(UNITS.map((u) => u.type));
const OPTION_ID = /^[a-z0-9_-]{1,64}$/;
const SPEC_ID = /^[a-z0-9_-]{1,32}$/;
// cases one history entry may hold: a shift has up to 5 patients today (PATIENTS_PER_SHIFT). A full history at this
// size still imports as a pasted code, which is a third larger than the JSON (tools/test-history.mjs)
export const MAX_SHIFT_CASES = 8;
// guided first shift (P2-04): null until the player finishes ('done') or skips ('skipped') it
const TUTORIAL_STATES = ['done', 'skipped'];

// The career ladder (P3-12): ten titles with gaps that widen as the career goes on. A shift played well
// earns about 850 XP (five cases near their maximum plus the closing bonus), so the first title takes
// one or two shifts and the last ones take several each; Professor(a) is about 40 shifts in.
export const LEVELS = [
  { xp: 0, title: 'Acadêmico(a)' },
  { xp: 1000, title: 'Interno(a)' },
  { xp: 2500, title: 'Residente R1' },
  { xp: 4500, title: 'Residente R2' },
  { xp: 7000, title: 'Residente R3' },
  { xp: 10000, title: 'Residente R4' },
  { xp: 14000, title: 'Residente R5' },
  { xp: 19000, title: 'Assistente' },
  { xp: 25000, title: 'Preceptor(a)' },
  { xp: 32000, title: 'Professor(a)' },
];

// The ladder before P3-12, kept only to tell a v3 save what its title was (migration 3 → 4).
const LEGACY_LEVELS = [
  { xp: 0, title: 'Interno(a)' },
  { xp: 300, title: 'Residente R1' },
  { xp: 800, title: 'Residente R2' },
  { xp: 1500, title: 'Residente R3' },
  { xp: 2500, title: 'Plantonista' },
  { xp: 4000, title: 'Médico(a) Assistente' },
  { xp: 6000, title: 'Preceptor(a)' },
  { xp: 9000, title: 'Chefe de Plantão' },
];

// The units the old ladder had, the only ones a v3 save could have opened; later units (PLT-31) never close again.
const LEGACY_UNITS = ['ubs-recife', 'upa-belem', 'hospital-bh', 'hospital-infantil-curitiba', 'picu-poa'];

/** 1-based level of `xp` on a ladder. */
const levelOn = (ladder, xp) => {
  let i = 0;
  while (i + 1 < ladder.length && xp >= ladder[i + 1].xp) i++;
  return i + 1;
};

export const BADGES = {
  first_shift: { icon: '🏥', name: 'Primeiro plantão', desc: 'Concluiu o primeiro plantão.' },
  sherlock: { icon: '🔎', name: 'Sherlock', desc: 'Diagnóstico e conduta corretos com até 3 perguntas.' },
  choosing_wisely: { icon: '🧾', name: 'Na medida certa', desc: '5 atendimentos seguidos sem nenhum exame desnecessário.' },
  time_is_muscle: { icon: '❤️‍🔥', name: 'Tempo é músculo', desc: 'IAM com supra conduzido dentro da janela crítica.' },
  golden_hour: { icon: '⏱️', name: 'Hora de ouro', desc: 'Choque séptico pediátrico tratado dentro da janela.' },
  sentinel: { icon: '🚨', name: 'Sentinela', desc: 'Encontrou todos os itens-chave de um caso.' },
  perfect_shift: { icon: '⭐', name: 'Plantão perfeito', desc: 'Três estrelas em todos os pacientes de um plantão, sem ninguém sem atendimento.' },
  primum_non_nocere: { icon: '🛡️', name: 'Primum non nocere', desc: 'Plantão inteiro sem conduta danosa, sem ninguém sem atendimento.' },
  longitudinal: { icon: '🔁', name: 'Cuidado longitudinal', desc: 'Concluiu um atendimento de retorno.' },
  around_brazil: { icon: '🗺️', name: 'Rodou o Brasil', desc: 'Deu plantão em 3 estados diferentes.' },
  marathoner: { icon: '🏃', name: 'Maratonista', desc: 'Concluiu 10 plantões.' },
};

const fresh = () => ({
  version: SAVE_VERSION, xp: 0, shifts: 0, cases: {}, badges: [], states: [],
  counters: { cleanStreak: 0, shiftsByType: {} }, settings: { muted: false }, doctorName: '', tutorial: null, careerNotice: null,
  // the shift in progress (P3-14): a snapshot from game/shift-save.js, or null. Never exported or imported.
  activeShift: null,
  // the newest changelog version the player has seen in "Novidades" (P0-10). A new player starts up to date;
  // a save from before the field reads as null (normalize), so the menu marks "Novidades" once.
  seenChangelog: latestVersion(),
  // the last HISTORY_MAX finished shifts, newest first (P3-20); see recordShift for an entry's fields
  history: [],
  // the player's optional 1-5 star ratings of a case (PLT-109): case id → [{ stars, at: 'YYYY-MM-DD' }], oldest first,
  // the last RATINGS_PER_CASE. Local only; an older save has no field, which reads as no ratings, so no migration.
  ratings: {},
  // the day's and the week's goals (PLT-62): { key, ids, paid } each, drawn when first seen; null before that
  goals: { day: null, week: null },
  // the daily shift (PLT-32): the latest day's attempt ({ key, status, unit, spec, marks, xp }) or null, and the streak
  // ({ count, best, last }: last is the latest finished day). See game/daily.js.
  daily: freshDaily(),
});

// MIGRATIONS[n] turns a version-n save into version n+1. A schema change bumps SAVE_VERSION and adds one entry.
const MIGRATIONS = {
  // v1: the original save, with no version field. v2 only adds the field.
  1: (s) => ({ ...s, version: 2 }),
  // v3 adds `tutorial` (P2-04). Someone who already played a shift is not offered the guided first shift.
  2: (s) => ({ ...s, version: 3, tutorial: Number.isInteger(s.shifts) && s.shifts > 0 ? 'done' : null }),
  // v4 adds `careerNotice` (P3-12): the level the player had on the old 8-level ladder, so the menu can say
  // once how the title changed. The XP stays; the level is recomputed from it. null when there is nothing to tell.
  3: (s) => ({ ...s, version: 4, careerNotice: legacyNotice(s.xp) }),
  // v5 adds the shift in progress (P3-14)
  4: (s) => ({ ...s, version: 5, activeShift: null }),
  // v6 adds the shift history (P3-20); older saves start with none
  5: (s) => ({ ...s, version: 6, history: [] }),
  // v7 adds the daily and weekly goals (PLT-62); the menu draws them on the next visit
  6: (s) => ({ ...s, version: 7, goals: { day: null, week: null } }),
  // v8 adds the finished shifts per unit type (PLT-31), which unit goals count. An older save gets credit from its
  // history (the last HISTORY_MAX shifts); shifts the coordinator took over do not count.
  7: (s) => ({ ...s, version: 8, counters: { ...(isObj(s.counters) ? s.counters : {}), shiftsByType: shiftsFromHistory(s.history) } }),
  // v9 adds the daily shift (PLT-32): no daily played and no streak
  8: (s) => ({ ...s, version: 9, daily: freshDaily() }),
};

function shiftsFromHistory(history) {
  const out = {};
  for (const e of Array.isArray(history) ? history : []) {
    const type = isObj(e) && !e.out && typeof e.unit === 'string' ? UNIT_TYPE_OF.get(e.unit) : undefined;
    if (type) out[type] = (out[type] ?? 0) + 1;
  }
  return out;
}

function legacyNotice(xp) {
  if (!isCount(xp) || xp === 0) return null;
  const from = levelOn(LEGACY_LEVELS, xp);
  return LEGACY_LEVELS[from - 1].title === LEVELS[levelOn(LEVELS, xp) - 1].title ? null : from;
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isCount = (v) => Number.isInteger(v) && v >= 0 && v <= MAX_COUNT;

class SaveError extends Error {}

/**
 * Checks every known field of a save (already migrated to SAVE_VERSION) and returns a fresh object.
 * Unknown keys are dropped, as are unknown badge and case ids (content changes between versions).
 * strict: a field with the wrong type or range throws SaveError; otherwise it falls back to its default.
 */
function normalize(raw, strict) {
  const out = fresh();
  const bad = (field) => { if (strict) throw new SaveError(`campo inválido: ${field}`); };
  const has = (k) => Object.hasOwn(raw, k);

  for (const k of ['xp', 'shifts']) {
    if (has(k)) { if (isCount(raw[k])) out[k] = raw[k]; else bad(k); }
  }
  if (has('cases')) {
    if (isObj(raw.cases) && Object.keys(raw.cases).length <= MAX_CASES) {
      for (const [id, stars] of Object.entries(raw.cases)) {
        if (!CASE_ID.test(id) || !Number.isInteger(stars) || stars < 0 || stars > 3) { bad('cases'); continue; }
        if (KNOWN_CASES.has(id)) out.cases[id] = stars;
      }
    } else bad('cases');
  }
  if (has('badges')) {
    if (Array.isArray(raw.badges)) {
      if (!raw.badges.every((b) => typeof b === 'string')) bad('badges');
      out.badges = [...new Set(raw.badges.filter((b) => typeof b === 'string' && Object.hasOwn(BADGES, b)))];
    } else bad('badges');
  }
  if (has('states')) {
    if (Array.isArray(raw.states) && raw.states.length <= MAX_STATES * 4) {
      if (!raw.states.every((u) => typeof u === 'string' && UF.test(u))) bad('states');
      // only states that have a unit count (the around_brazil badge counts them)
      out.states = [...new Set(raw.states.filter((u) => KNOWN_UFS.has(u)))].slice(0, MAX_STATES);
    } else bad('states');
  }
  if (has('counters')) {
    const c = raw.counters;
    const byType = isObj(c) ? c.shiftsByType : undefined;
    const typesOk = byType === undefined || (isObj(byType) && Object.values(byType).every(isCount));
    if (isObj(c) && (!Object.hasOwn(c, 'cleanStreak') || isCount(c.cleanStreak)) && typesOk) {
      out.counters.cleanStreak = c.cleanStreak ?? 0;
      // unknown unit types are dropped (content changes between versions)
      for (const [t, n] of Object.entries(byType ?? {})) if (KNOWN_TYPES.has(t)) out.counters.shiftsByType[t] = n;
    } else bad('counters');
  }
  if (has('settings')) {
    const st = raw.settings;
    const volOk = (v) => typeof v === 'number' && v >= 0 && v <= 1;
    if (isObj(st) && (!Object.hasOwn(st, 'muted') || typeof st.muted === 'boolean') && (!Object.hasOwn(st, 'musicVolume') || volOk(st.musicVolume))
      && (!Object.hasOwn(st, 'reducedMotion') || typeof st.reducedMotion === 'boolean')
      && (!Object.hasOwn(st, 'testsExpanded') || typeof st.testsExpanded === 'boolean')
      && (!Object.hasOwn(st, 'preceptor') || typeof st.preceptor === 'boolean')) {
      out.settings.muted = st.muted ?? false;
      if (Object.hasOwn(st, 'musicVolume')) out.settings.musicVolume = st.musicVolume;
      // "Movimento reduzido" (P2-11); an older save has no key, which reads as off
      if (Object.hasOwn(st, 'reducedMotion')) out.settings.reducedMotion = st.reducedMotion;
      // "Expandir tudo" in the Exames tab (P2-14); missing reads as collapsed
      if (Object.hasOwn(st, 'testsExpanded')) out.settings.testsExpanded = st.testsExpanded;
      // preceptor review (PLT-35): the player's choice; missing reads as the difficulty tier's default
      if (Object.hasOwn(st, 'preceptor')) out.settings.preceptor = st.preceptor;
    } else bad('settings');
  }
  if (has('doctorName')) {
    if (typeof raw.doctorName === 'string' && raw.doctorName.length <= MAX_NAME) out.doctorName = raw.doctorName;
    else bad('doctorName');
  }
  if (has('tutorial')) {
    if (raw.tutorial === null || TUTORIAL_STATES.includes(raw.tutorial)) out.tutorial = raw.tutorial;
    else bad('tutorial');
  }
  if (has('careerNotice')) {
    const n = raw.careerNotice;
    if (n === null || (Number.isInteger(n) && n >= 1 && n <= LEGACY_LEVELS.length)) out.careerNotice = n;
    else bad('careerNotice');
  }
  // a save from before P0-10 has no field: null, so the menu marks "Novidades" once
  out.seenChangelog = null;
  if (has('seenChangelog')) {
    const v = raw.seenChangelog;
    if (v === null || (typeof v === 'string' && VERSION_RE.test(v))) out.seenChangelog = v;
    else bad('seenChangelog');
  }
  if (has('history')) {
    if (Array.isArray(raw.history) && raw.history.length <= HISTORY_MAX) {
      for (const e of raw.history) {
        const entry = historyEntry(e);
        if (entry === undefined) bad('history');
        else if (entry) out.history.push(entry);
      }
    } else bad('history');
  }
  if (has('ratings')) {
    if (isObj(raw.ratings) && Object.keys(raw.ratings).length <= MAX_CASES) {
      const okRating = (r) => isObj(r) && isScore(r.stars, 5) && r.stars >= 1 && typeof r.at === 'string' && DAY.test(r.at);
      for (const [id, list] of Object.entries(raw.ratings)) {
        // rateCase may leave one line over the cap until the next rating; the oldest lines go here
        if (!CASE_ID.test(id) || !Array.isArray(list) || !list.length || list.length > RATINGS_PER_CASE + 1 || !list.every(okRating)) { bad('ratings'); continue; }
        if (KNOWN_CASES.has(id)) out.ratings[id] = list.slice(-RATINGS_PER_CASE).map((r) => ({ stars: r.stars, at: r.at }));
      }
    } else bad('ratings');
  }
  if (has('goals')) {
    const g = raw.goals;
    const day = isObj(g) ? goalsPeriod(g.day, 'day', DAY_KEY, DAILY_COUNT) : undefined;
    const week = isObj(g) ? goalsPeriod(g.week, 'week', WEEK_KEY, 1) : undefined;
    if (day === undefined || week === undefined) bad('goals');
    else out.goals = { day, week };
  }
  if (has('daily')) {
    const d = dailyState(raw.daily);
    if (d === undefined) bad('daily');
    else out.daily = d;
  }
  // a stored shift in progress is kept only when it restores cleanly; an imported one is ignored (strict mode is import)
  if (!strict && has('activeShift') && validSnapshot(raw.activeShift)) out.activeShift = raw.activeShift;
  return out;
}

const isScore = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
const isId = (v, re) => typeof v === 'string' && re.test(v);
const optId = (v) => v === null || isId(v, OPTION_ID);

/** One period of the goals (PLT-62): the checked copy, null when not drawn yet, undefined when malformed.
 *  Goal ids the game no longer has are dropped; a paid id must be one of the period's goals. */
function goalsPeriod(p, period, keyRe, max) {
  if (p === null || p === undefined) return null;
  if (!isObj(p) || !isId(p.key, keyRe) || !Array.isArray(p.ids) || p.ids.length > max || !Array.isArray(p.paid)
    || p.paid.length > max || ![...p.ids, ...p.paid].every((id) => isId(id, GOAL_ID))) return undefined;
  const ids = [...new Set(p.ids)].filter((id) => GOALS[id]?.period === period);
  return { key: p.key, ids, paid: [...new Set(p.paid)].filter((id) => ids.includes(id)) };
}

/** The daily shift's state (PLT-32): the checked copy, undefined when malformed. An attempt at a unit the game no
 *  longer has is dropped; the streak stays. */
function dailyState(d) {
  if (!isObj(d) || !isObj(d.streak)) return undefined;
  const s = d.streak;
  if (!isCount(s.count) || !isCount(s.best) || s.count > s.best || !(s.last === null || isId(s.last, DAY_KEY))) return undefined;
  const streak = { count: s.count, best: s.best, last: s.last };
  const a = d.day;
  if (a === null || a === undefined) return { day: null, streak };
  if (!isObj(a) || !isId(a.key, DAY_KEY) || !DAILY_STATUSES.includes(a.status) || !isId(a.unit, CASE_ID) || !isId(a.spec, SPEC_ID)
    || !Array.isArray(a.marks) || a.marks.length > MAX_SHIFT_CASES || !a.marks.every((m) => Number.isInteger(m) && m >= UNSEEN && m <= 3)
    || !isCount(a.xp)) return undefined;
  if (!KNOWN_UNITS.has(a.unit)) return { day: null, streak };
  return { day: { key: a.key, status: a.status, unit: a.unit, spec: a.spec, marks: [...a.marks], xp: a.xp }, streak };
}

/** One case of a history entry: the checked copy, null when its case left the game, undefined when malformed. */
function historyCase(c) {
  if (!isObj(c) || !isId(c.id, CASE_ID) || !optId(c.dx) || !optId(c.cd) || !isScore(c.stars, 3) || !isCount(c.pts)
    || !isScore(c.unn, 1000) || !['dxOk', 'cdOk', 'harm', 'det'].every((k) => typeof c[k] === 'boolean')) return undefined;
  if (!KNOWN_CASES.has(c.id)) return null;
  // the name drawn in that shift (PLT-229): optional; an entry saved before it, or with a malformed one, shows the
  // case's own name
  const nm = validDraw(CASE_BY_ID.get(c.id), c.nm) ? { nm: { ...c.nm } } : {};
  return { id: c.id, dx: c.dx, cd: c.cd, stars: c.stars, pts: c.pts, dxOk: c.dxOk, cdOk: c.cdOk, harm: c.harm, unn: c.unn, det: c.det, ...nm };
}

/** One shift of the history: the checked copy, null when its unit left the game, undefined when malformed. */
function historyEntry(e) {
  if (!isObj(e) || typeof e.at !== 'string' || e.at.length > 40 || Number.isNaN(Date.parse(e.at)) || !isId(e.unit, CASE_ID)
    || !isId(e.spec, SPEC_ID) || !isCount(e.clock) || !['seen', 'unseen', 'left'].every((k) => isScore(e[k], 100))
    || !isScore(e.sat, 100) || !isCount(e.xp) || !isCount(e.bonus) || typeof e.out !== 'boolean'
    || !Array.isArray(e.cases) || e.cases.length > MAX_SHIFT_CASES) return undefined;
  const cases = e.cases.map(historyCase);
  if (cases.includes(undefined)) return undefined;
  if (!KNOWN_UNITS.has(e.unit)) return null;
  return { at: e.at, unit: e.unit, spec: e.spec, clock: e.clock, seen: e.seen, unseen: e.unseen, left: e.left, sat: e.sat,
    xp: e.xp, bonus: e.bonus, out: e.out, cases: cases.filter(Boolean) };
}

/** Runs the migration chain. Throws SaveError for a version this game cannot read. */
function migrate(raw) {
  let v = Object.hasOwn(raw, 'version') ? raw.version : 1;
  if (!Number.isInteger(v) || v < 1) throw new SaveError('versão inválida');
  if (v > SAVE_VERSION) throw new SaveError('Este progresso é de uma versão mais nova do jogo. Atualize a página e tente de novo.');
  let s = raw;
  while (v < SAVE_VERSION) { s = MIGRATIONS[v](s); v += 1; }
  return s;
}

/** Reads the stored save leniently: an odd field falls back to its default, the rest is kept. */
export function fromStored(text) {
  if (!text) return fresh();
  try {
    const raw = JSON.parse(text);
    if (!isObj(raw)) return fresh();
    let migrated;
    try { migrated = migrate(raw); } catch { migrated = raw; } // an unreadable version keeps the fields it can read
    return normalize(migrated, false);
  } catch { return fresh(); }
}

export function load() {
  try { return fromStored(localStorage.getItem(KEY)); } catch { return fresh(); }
}

/** Writes the save. Returns false when storage is unavailable (private mode, quota). */
export function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...state, version: SAVE_VERSION })); return true; } catch { return false; }
}

/** The export file: the current save marked with the app name. */
export function exportSave(state) {
  const { activeShift, ...progress } = normalize({ ...state }, false); // a shift in progress stays in this browser
  return JSON.stringify({ app: APP, ...progress, version: SAVE_VERSION, exportedAt: new Date().toISOString() });
}

// Base64 of the UTF-8 JSON, so names with accents survive copy and paste.
export function encodeCode(json) {
  let bin = '';
  for (const b of new TextEncoder().encode(json)) bin += String.fromCharCode(b);
  return btoa(bin);
}

function decodeCode(code) {
  const bin = atob(code.replace(/\s+/g, ''));
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, (ch) => ch.charCodeAt(0)));
}

/**
 * Parses an imported save (file contents or a pasted code). The input is untrusted:
 * returns { ok: true, state } or { ok: false, error } with a pt-BR message, and never touches storage.
 */
export function parseImport(input) {
  if (typeof input !== 'string') return { ok: false, error: 'Arquivo ou código vazio.' };
  const text = input.trim();
  if (!text) return { ok: false, error: 'Arquivo ou código vazio.' };
  if (text.length > MAX_IMPORT_BYTES) return { ok: false, error: 'Arquivo ou código grande demais para um progresso do Plantão.' };
  let raw;
  try {
    raw = JSON.parse(text.startsWith('{') ? text : decodeCode(text));
  } catch { return { ok: false, error: 'Não foi possível ler: o arquivo ou código não é um progresso do Plantão.' }; }
  if (!isObj(raw) || raw.app !== APP) return { ok: false, error: 'Não foi possível ler: o arquivo ou código não é um progresso do Plantão.' };
  try {
    return { ok: true, state: normalize(migrate(raw), true) };
  } catch (e) {
    if (e instanceof SaveError) return { ok: false, error: /^Este progresso/.test(e.message) ? e.message : `Progresso corrompido (${e.message}). Nada foi alterado.` };
    throw e;
  }
}

/**
 * Records the player's 1-5 rating of a case (PLT-109), dated with the local day, as a new line of its history.
 * replace: the line added last (on the same feedback screen) gives way to this one; stars null only removes it.
 */
export function rateCase(state, caseId, stars, replace = false, now = new Date()) {
  const list = state.ratings[caseId] ?? [];
  if (replace) list.pop();
  // the oldest lines go only when a new line comes, never on a replace or "Limpar", so taking back this screen's
  // line can't lose a past one; the list may hold one line over the cap until then (normalize trims it on load)
  else if (stars !== null && list.length > RATINGS_PER_CASE) list.splice(0, list.length - RATINGS_PER_CASE);
  if (stars !== null) {
    const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    list.push({ stars, at: day });
  }
  if (list.length) state.ratings[caseId] = list; else delete state.ratings[caseId];
}

export function reset() {
  try { localStorage.removeItem(KEY); } catch { /* noop */ }
  return fresh();
}

export function levelOf(xp) {
  const i = levelOn(LEVELS, xp) - 1;
  const cur = LEVELS[i], next = LEVELS[i + 1];
  return {
    index: i, number: i + 1, title: cur.title,
    progress: next ? (xp - cur.xp) / (next.xp - cur.xp) : 1,
    nextXp: next?.xp ?? null,
  };
}

// Past the top title (PLT-64) every DISTINCTION_XP more earns a repeatable rank, "Distinção N". It comes from
// the XP alone, so the save holds nothing new. 8,000 XP is about ten good shifts, a little over the last gap.
export const DISTINCTION_XP = 8000;

/** The repeatable rank past the top level: how many distinctions, progress toward the next and XP to go. */
export function distinctionOf(xp) {
  const top = LEVELS[LEVELS.length - 1].xp;
  if (!(xp >= top)) return null;
  const past = xp - top;
  const count = Math.floor(past / DISTINCTION_XP);
  const into = past - count * DISTINCTION_XP;
  return { count, progress: into / DISTINCTION_XP, xpToNext: DISTINCTION_XP - into };
}

/**
 * What the one-time career notice tells a player whose save predates the new ladder (P3-12), or null.
 * `relocked` lists, per level, the units the old level had open and the new one does not.
 */
export function careerChange(state) {
  const from = state.careerNotice;
  if (!from || !LEGACY_LEVELS[from - 1]) return null;
  const to = levelOf(state.xp);
  const closed = UNITS.filter((u) => LEGACY_UNITS.includes(u.id) && u.unlockLevel <= from && u.unlockLevel > to.number);
  const levels = [...new Set(closed.map((u) => u.unlockLevel))];
  return {
    from: { number: from, title: LEGACY_LEVELS[from - 1].title, of: LEGACY_LEVELS.length },
    to: { number: to.number, title: to.title, of: LEVELS.length },
    relocked: levels.sort((a, b) => a - b).map((n) => ({ level: n, title: levelTitle(n), units: closed.filter((u) => u.unlockLevel === n) })),
  };
}

/** Title of level n (1-based); the single source for level names. */
export const levelTitle = (n) => LEVELS[n - 1]?.title ?? '';

/** XP still needed to reach level n (0 when already there). */
export const xpToLevel = (xp, n) => Math.max(0, (LEVELS[n - 1]?.xp ?? 0) - xp);

/**
 * Every level with its state for the career screen. At the top level the last one stays 'current'. `unlocks` are
 * the level's units, each with its goal progress (null without a goal); `features` the features it opens.
 */
export function careerTrack(xp, counts = {}) {
  const cur = levelOf(xp);
  return LEVELS.map((l, i) => ({
    number: i + 1, title: l.title, xp: l.xp,
    state: i < cur.index ? 'reached' : i === cur.index ? 'current' : 'locked',
    xpToGo: xpToLevel(xp, i + 1),
    progress: i === cur.index ? cur.progress : null,
    xpToNext: i === cur.index && cur.nextXp != null ? cur.nextXp - xp : null,
    isMax: i === LEVELS.length - 1,
    distinction: i === LEVELS.length - 1 ? distinctionOf(xp) : null,
    unlocks: UNITS.filter((u) => u.unlockLevel === i + 1).map((unit) => ({ unit, goal: unitGoal(unit, counts) })),
    features: FEATURE_UNLOCKS.filter((f) => f.level === i + 1),
  }));
}

/** Applies an encounter result. Returns newly earned badges. */
export function applyCase(state, caseData, result) {
  const earned = [];
  const give = (id) => { if (!state.badges.includes(id)) { state.badges.push(id); earned.push(id); } };

  state.xp += result.points;
  state.cases[caseData.id] = Math.max(state.cases[caseData.id] || 0, result.stars);

  if (result.dxOk && result.cdOk && result.questionsAsked <= 3) give('sherlock');
  if (result.keyTotal && result.keyHit === result.keyTotal) give('sentinel');
  if (caseData.type === 'follow_up') give('longitudinal');
  if (caseData.id === 'im-stemi' && result.timeCriticalOk && result.cdOk) give('time_is_muscle');
  if (caseData.id === 'picu-septic-shock' && result.timeCriticalOk && result.cdOk) give('golden_hour');

  state.counters.cleanStreak = result.unnecessaryCount === 0 ? state.counters.cleanStreak + 1 : 0;
  if (state.counters.cleanStreak >= 5) give('choosing_wisely');
  return earned;
}

/** Applies a logbook retry (PLT-33): the case's best stars rise when higher, and nothing else in the save changes
 *  (no XP, badges, clean streak, shift count, states or history). Returns true when the best result rose. */
export function applyPractice(state, caseId, stars) {
  const old = state.cases[caseId] ?? 0;
  if (Object.hasOwn(state.cases, caseId) && stars <= old) return false;
  state.cases[caseId] = Math.max(old, stars);
  return stars > old;
}

// XP taken from the closing bonus for each patient not seen by the end of the shift.
export const UNSEEN_PENALTY = 30;
// The closing bonus's share for results (P1-15): this many XP times the share of seen patients resolved.
export const RESULTS_BONUS = 50;
/** A case resolved for the closing bonus: the right management with a correct or acceptable diagnosis. */
export const resolvedCase = (r) => !!r.cdOk && !!(r.dxOk || r.dxAcceptable);

/** The badges that judge the whole shift (P1-15): withheld by unseen patients and by a walk-out (P2-20). */
export const SHIFT_WIDE_BADGES = ['perfect_shift', 'primum_non_nocere'];

/** Applies the end-of-shift result. Returns newly earned badges, the badges an unseen patient withheld
 *  (`blocked`, only those the player does not own yet) and the parts of the closing bonus. After a walk-out (P2-20)
 *  the bonus is 0 and the shift-wide badges (SHIFT_WIDE_BADGES) are neither given nor listed as blocked. */
export function applyShift(state, shift) {
  const earned = [];
  const blocked = [];
  const give = (id) => { if (!state.badges.includes(id)) { state.badges.push(id); earned.push(id); } };
  state.shifts += 1;
  // finished shifts per unit type (PLT-31), which unit goals count; a shift the coordinator took over does not count
  if (!shift.walkedOut) {
    const byType = ((state.counters ??= { cleanStreak: 0 }).shiftsByType ??= {});
    byType[shift.unit.type] = Math.min(MAX_COUNT, (byType[shift.unit.type] ?? 0) + 1);
  }
  if (!state.states.includes(shift.unit.uf)) state.states.push(shift.unit.uf);
  give('first_shift');
  const rs = shift.results.map((r) => r.result);
  // unseen() also lists the patients who gave up and left
  const unseen = shift.unseen().length;
  // the coordinator took over (P2-20): no closing bonus and no shift-wide badges; finished cases keep their XP
  const walkedOut = !!shift.walkedOut;
  // badges that judge the whole shift need every patient seen (P1-15)
  const shiftWide = {
    perfect_shift: rs.length > 0 && rs.every((r) => r.stars === 3),
    primum_non_nocere: rs.length > 0 && rs.every((r) => !r.harmful),
  };
  for (const id of walkedOut ? [] : SHIFT_WIDE_BADGES) {
    const met = shiftWide[id];
    if (!met) continue;
    if (!unseen) give(id);
    else if (!state.badges.includes(id)) blocked.push({ id, unseen });
  }
  if (state.states.length >= 3) give('around_brazil');
  if (state.shifts >= 10) give('marathoner');
  // the closing bonus follows the results: RESULTS_BONUS × the share of seen patients resolved, plus 10 per
  // 3-star case. Patients left unseen cost UNSEEN_PENALTY each, never below zero; shift satisfaction (P1-06)
  // adds or takes a little from the same bonus, never from a case's score
  const seen = rs.length;
  const resolved = rs.filter(resolvedCase).length;
  const resultsBonus = seen ? Math.round((RESULTS_BONUS * resolved) / seen) : 0;
  const unseenPenalty = UNSEEN_PENALTY * unseen;
  const satisfaction = shift.satisfaction ?? 100;
  // losses a random event caused (P1-09) are shown but do not count in the bonus
  const gradedSatisfaction = shift.gradedSatisfaction ?? satisfaction;
  const satisfactionBonus = satisfactionXp(gradedSatisfaction);
  const bonus = walkedOut ? 0 : Math.max(0, resultsBonus + 10 * rs.filter((r) => r.stars === 3).length - unseenPenalty + satisfactionBonus);
  state.xp += bonus;
  return { earned, blocked, bonus, walkedOut, seen, resolved, resultsBonus, unseen, unseenPenalty, satisfaction, gradedSatisfaction, satisfactionBonus };
}

/** A history case's data as the player saw it: the worsened version when the patient worsened while waiting (P1-07). */
export function historyCaseData(hc) {
  const base = namedCase(CASE_BY_ID.get(hc.id), hc.nm);
  return (hc.det && worsenedCase(base)) || base;
}

/**
 * Adds a finished shift to the history (P3-20), newest first, keeping the last HISTORY_MAX. `closing` is what
 * applyShift returned. Case and option ids are stored, not labels: the history screen reads the labels from the data.
 */
export function recordShift(state, shift, closing, now = new Date()) {
  const cases = shift.results.map(({ enc, result: r }) => ({
    id: enc.base.id, dx: r.chosen?.dx ?? null, cd: r.chosen?.cd ?? null, stars: r.stars, pts: r.points,
    dxOk: !!r.dxOk, cdOk: !!r.cdOk, harm: !!r.harmful, unn: r.unnecessaryCount ?? 0, det: !!r.deteriorated,
    ...(enc.names ? { nm: { ...enc.names } } : {}),
  }));
  const entry = {
    at: now.toISOString(), unit: shift.unit.id, spec: shift.specialty, clock: Math.round(shift.clock),
    seen: closing.seen, unseen: closing.unseen, left: shift.encounters.filter((e) => e.status === 'left').length,
    sat: closing.satisfaction, xp: cases.reduce((s, c) => s + c.pts, 0) + closing.bonus, bonus: closing.bonus,
    out: !!closing.walkedOut, cases,
  };
  state.history = [entry, ...(state.history ?? [])].slice(0, HISTORY_MAX);
  return entry;
}
