// A shift in progress as plain JSON, so it survives a reload or a closed tab (P3-14). No DOM.
// The snapshot keeps ids and indexes, never case text: on restore, cases, questions, exams and options come
// from the current content, and test records are rebuilt from it plus the stored timing. Encounters are
// referenced by their index in `encounters`. Restore checks every field and returns null when anything is off,
// so a stale or edited snapshot is dropped and never crashes the game.
import { UNITS, EXAMS, SPECIALTIES } from '../data/catalog.js';
import { TIER_IDS } from './difficulty.js';
import { CASES } from '../data/cases/index.js';
import { Shift, EVENT_IDS, mulberry32, DEFERRED_RESULT } from './shift.js';
import { Encounter } from './encounter.js';
import { namedCase, validDraw } from './names.js';
import { DAY_KEY } from './goals.js';

// A change to what a shift or an encounter holds bumps this; an older snapshot is then dropped, since a shift is
// about 15 minutes of play (tools/test-shift-save.mjs fails on a field the snapshot does not handle).
export const SNAPSHOT_FORMAT = 2; // 2: Splins and the coordinator's walk-out (P2-20)

const CASE_BY_ID = new Map(CASES.map((c) => [c.id, c]));
const STATUSES = ['waiting', 'in_progress', 'paused', 'awaiting_results', 'done', 'left'];
const MAX_ENCOUNTERS = 20;
const MAX_LIST = 500;
const MAX_TEXT = 500;
const LIMIT = 1e6; // clock minutes, real milliseconds and points all stay far below this

class Bad extends Error {}
const fail = () => { throw new Bad(); };
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const obj = (v) => (isObj(v) ? v : fail());
const num = (v) => (typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= LIMIT ? v : fail());
const int = (v) => (Number.isInteger(v) && Math.abs(v) <= LIMIT ? v : fail());
const int32 = (v) => (Number.isInteger(v) && v >= -(2 ** 31) && v < 2 ** 31 ? v : fail());
const bool = (v) => (typeof v === 'boolean' ? v : fail());
const text = (v) => (typeof v === 'string' && v.length <= MAX_TEXT ? v : fail());
const list = (v, max = MAX_LIST) => (Array.isArray(v) && v.length <= max ? v : fail());
const orNull = (check) => (v) => (v == null ? null : check(v));
const oneOf = (options) => (v) => (options.includes(v) ? v : fail());
const span = (v) => { obj(v); return { from: num(v.from), to: orNull(num)(v.to) }; };

// --- snapshot ---------------------------------------------------------------------------------------------

/**
 * The shift as JSON-safe data. `view`: what the screen holds for the patient in the room ({ tab, decision }),
 * stored as is. Per encounter, the chart state of a paused patient (`_resume`) and the tabs shown (`_tabs`)
 * come along, so the next-step highlight and a paused chart pick up where they were.
 */
export function snapshotShift(shift, view = null) {
  const at = (enc) => (enc ? shift.encounters.indexOf(enc) : null);
  return {
    format: SNAPSHOT_FORMAT,
    unit: shift.unit.id,
    specialty: shift.specialty,
    deterioration: shift.deterioration,
    tier: shift.tier?.id ?? null, // PLT-35: fixed when the shift started; a snapshot from before has no key
    clock: shift.clock,
    realMs: shift.realMs,
    labExtra: shift.labExtra,
    rnd: { main: shift.rnd.state(), wait: shift.waitRnd.state(), option: shift.optionRnd.state(), event: shift.eventRnd.state() },
    messages: [...shift.messages],
    satisfaction: shift.satisfaction,
    splins: { on: shift.splinsOn, max: shift.maxSplins, left: shift.splins, walkedOut: shift.walkedOut && { ...shift.walkedOut } },
    splinLog: shift.splinLog.map((l) => ({ ...l, enc: at(l.enc) })),
    satisfactionLog: shift.satisfactionLog.map((l) => ({ ...l, enc: at(l.enc) })),
    lostSpans: shift.lostSpans.map((sp) => ({ ...sp })),
    effects: shift.effects.map((f) => ({ ...f, enc: at(f.enc) })),
    pendingEvents: shift.pendingEvents.map((ev) => ({ id: ev.id, at: ev.at, fired: !!ev.fired })),
    encounters: shift.encounters.map(snapshotEncounter),
    current: at(shift.current),
    results: shift.results.map(({ enc, result }) => ({ enc: at(enc), result: structuredClone(result) })),
    view: view && { tab: view.tab, decision: { ...view.decision } },
    // the day key of a daily shift (PLT-32); a snapshot from before has none and reads as a normal shift
    daily: shift.daily,
  };
}

function snapshotEncounter(e) {
  return {
    case: e.base.id,
    names: e.names && { ...e.names },
    deterioratedAt: e.deterioratedAt,
    asked: [...e.asked],
    examined: [...e.examined],
    // tests the patient brought come back from the case; ordered ones keep only their timing
    requested: [...e.requested].filter(([, r]) => !r.brought).map(([id, r]) => ({
      id, requestedAt: r.requestedAt, readyAt: r.readyAt, delayedFrom: r.delayedFrom ?? null, delayedBy: r.delayedBy ?? null, deferred: !!r.deferred,
    })),
    minutesSpent: e.minutesSpent,
    time: { ...e.time },
    roomSpans: e.roomSpans.map((sp) => ({ ...sp })),
    roomWaits: e.roomWaits.map((sp) => ({ ...sp })),
    arrivedAt: e.arrivedAt,
    firstSeenAt: e.firstSeenAt,
    status: e.status,
    impatient: e.impatient,
    leftAt: e.leftAt,
    recallImpatient: e.recallImpatient,
    leftAfterResults: e.leftAfterResults,
    // the history keeps its order; its text comes back from the case
    log: e.log.map((l) => ({ kind: l.kind, id: l.id })),
    hypothesis: e.hypothesis && { ...e.hypothesis },
    preceptorStopped: e.preceptorStopped,
    dxOptions: e.dxOptions.map((o) => o.id),
    cdOptions: e.cdOptions.map((o) => o.id),
    resume: e._resume ? { tab: e._resume.tab, decision: { ...e._resume.decision } } : null,
    tabs: e._tabs ? { opened: [...e._tabs.opened], readySeen: e._tabs.readySeen } : null,
  };
}

// --- restore ----------------------------------------------------------------------------------------------

/** Rebuilds the shift from a snapshot: { shift, view } or null when the snapshot cannot be trusted. */
export function restoreShift(snap) {
  try { return restore(snap); } catch (e) { if (e instanceof Bad || e instanceof TypeError) return null; throw e; }
}

/** True when restoreShift would accept the snapshot. */
export const validSnapshot = (snap) => restoreShift(snap) != null;

function restore(snap) {
  obj(snap);
  if (snap.format !== SNAPSHOT_FORMAT) fail();
  const unit = UNITS.find((u) => u.id === snap.unit) ?? fail();
  if (!Object.hasOwn(SPECIALTIES, snap.specialty)) fail();
  const shift = new Shift({ unit, specialty: snap.specialty, caseIds: [], events: false, deterioration: bool(snap.deterioration) });

  const encounters = list(snap.encounters, MAX_ENCOUNTERS).map((x) => restoreEncounter(x, unit.type));
  if (!encounters.length) fail();
  const encAt = (i) => (i == null ? null : encounters[int(i)] ?? fail());
  shift.encounters = encounters;
  // the difficulty tier (PLT-35): null or a known id; an older snapshot has no key and main.js fills it in
  if (Object.hasOwn(snap, 'tier')) shift.setTier(orNull(oneOf(TIER_IDS))(snap.tier));
  shift.clock = num(snap.clock);
  shift.realMs = num(snap.realMs);
  shift.labExtra = num(snap.labExtra);
  const rnd = obj(snap.rnd);
  shift.rnd = mulberry32(int32(rnd.main));
  shift.waitRnd = mulberry32(int32(rnd.wait));
  shift.optionRnd = mulberry32(int32(rnd.option));
  shift.eventRnd = mulberry32(int32(rnd.event));
  shift.messages = list(snap.messages).map(text);
  shift.satisfaction = num(snap.satisfaction);
  shift.satisfactionLog = list(snap.satisfactionLog).map((l) => {
    obj(l);
    return { delta: num(l.delta), reason: text(l.reason), at: num(l.at), enc: encAt(l.enc), limit: orNull(num)(l.limit), excused: orNull(text)(l.excused), from: orNull(num)(l.from) };
  });
  const sp = obj(snap.splins);
  shift.splinsOn = bool(sp.on);
  shift.maxSplins = int(sp.max);
  shift.splins = int(sp.left);
  if (shift.maxSplins < 1 || shift.splins < 0 || shift.splins > shift.maxSplins) fail();
  shift.walkedOut = sp.walkedOut == null ? null : { at: num(obj(sp.walkedOut).at) };
  // a shift at 0 has always walked out (changeSplins)
  if ((shift.splins === 0) !== (shift.walkedOut != null)) fail();
  shift.splinLog = list(snap.splinLog).map((l) => {
    obj(l);
    return { delta: int(l.delta), reason: oneOf(['case', 'left'])(l.reason), at: num(l.at), enc: encAt(l.enc) ?? fail() };
  });
  shift.lostSpans = list(snap.lostSpans).map((sp) => { obj(sp); return { from: num(sp.from), to: num(sp.to), event: oneOf(EVENT_IDS)(sp.event) }; });
  shift.effects = list(snap.effects).map((f) => {
    obj(f);
    const out = { id: oneOf(EVENT_IDS)(f.id), until: num(f.until), label: text(f.label), detail: text(f.detail) };
    const enc = encAt(f.enc);
    if (enc) out.enc = enc;
    if (f.resolved != null) out.resolved = bool(f.resolved);
    if (out.id === 'companion_complaint' && !enc) fail(); // checkCompanions reads its patient
    return out;
  });
  shift.pendingEvents = [];
  for (const ev of list(snap.pendingEvents)) {
    obj(ev);
    shift.scheduleEvent(oneOf(EVENT_IDS)(ev.id), num(ev.at));
    if (bool(ev.fired)) shift.pendingEvents.at(-1).fired = true;
  }
  shift.current = encAt(snap.current);
  if (shift.current && (shift.current.status !== 'in_progress' || shift.walkedOut)) fail();
  shift.results = list(snap.results, MAX_ENCOUNTERS).map((r) => {
    obj(r);
    const enc = encAt(r.enc) ?? fail();
    if (enc.status !== 'done') fail();
    return { enc, result: restoreResult(r.result) };
  });
  const view = snap.view == null ? null : chartView(snap.view, shift.current ?? fail());
  shift.daily = snap.daily == null ? null : typeof snap.daily === 'string' && DAY_KEY.test(snap.daily) ? snap.daily : fail();
  return { shift, view };
}

function restoreEncounter(x, unitType) {
  obj(x);
  const base = CASE_BY_ID.get(x.case) ?? fail();
  // the drawn name (PLT-229): absent in a snapshot saved before it, which keeps the case's own name
  const names = x.names == null ? null : validDraw(base, x.names) ? { ...x.names } : fail();
  const e = new Encounter(namedCase(base, names), unitType);
  e.names = names;
  const at = orNull(num)(x.deterioratedAt);
  if (at != null && !e.deteriorate(at)) fail();
  const c = e.c;
  const qIds = new Set(c.questions.map((q) => q.id));
  const pIds = new Set(c.physical.map((p) => p.id));
  for (const id of list(x.asked)) if (qIds.has(id)) e.asked.add(id); else fail();
  for (const id of list(x.examined)) if (pIds.has(id)) e.examined.add(id); else fail();
  for (const r of list(x.requested)) {
    obj(r);
    if (!Object.hasOwn(EXAMS, r.id) || e.requested.has(r.id)) fail();
    // the same record an order makes; its timing and event delays come from the snapshot
    const rec = e.request(r.id, num(r.requestedAt));
    rec.readyAt = num(r.readyAt);
    if (r.delayedFrom != null) { rec.delayedFrom = num(r.delayedFrom); rec.delayedBy = oneOf(EVENT_IDS)(r.delayedBy); }
    if (bool(r.deferred)) { rec.deferred = true; rec.result = DEFERRED_RESULT; }
  }
  e.minutesSpent = num(x.minutesSpent);
  const t = obj(x.time);
  e.time = { questions: num(t.questions), physical: num(t.physical), orders: num(t.orders), thinking: num(t.thinking), tests: t.tests == null ? 0 : num(t.tests) };
  e.roomSpans = list(x.roomSpans).map(span);
  e.roomWaits = list(x.roomWaits).map(span);
  e.arrivedAt = num(x.arrivedAt);
  e.firstSeenAt = orNull(num)(x.firstSeenAt);
  e.status = oneOf(STATUSES)(x.status);
  e.impatient = bool(x.impatient);
  e.leftAt = orNull(num)(x.leftAt);
  // the recall wait (PLT-140): absent in a snapshot saved before it
  e.recallImpatient = x.recallImpatient == null ? false : bool(x.recallImpatient);
  e.leftAfterResults = x.leftAfterResults == null ? false : bool(x.leftAfterResults);
  e.log = list(x.log).map((l) => {
    obj(l);
    if (l.kind === 'q') { const q = c.questions.find((y) => y.id === l.id) ?? fail(); return { kind: 'q', id: q.id, q: q.q, a: q.a }; }
    if (l.kind === 'p') { const p = c.physical.find((y) => y.id === l.id) ?? fail(); return { kind: 'p', id: p.id, label: p.label, finding: p.finding }; }
    return fail();
  });
  if (x.hypothesis != null) {
    obj(x.hypothesis);
    if (!c.diagnosis.options.some((o) => o.id === x.hypothesis.dx)) fail();
    e.hypothesis = { dx: x.hypothesis.dx, at: num(x.hypothesis.at) };
  }
  // PLT-35; a snapshot from before has no key
  if (x.preceptorStopped != null) e.preceptorStopped = bool(x.preceptorStopped);
  e.dxOptions = optionOrder(x.dxOptions, c.diagnosis.options);
  e.cdOptions = optionOrder(x.cdOptions, c.conduct.options);
  if (x.resume != null) e._resume = chartView(x.resume, e);
  if (x.tabs != null) {
    obj(x.tabs);
    e._tabs = { opened: new Set(list(x.tabs.opened, 10).map(tabName)), readySeen: int(x.tabs.readySeen) };
  }
  return e;
}

/** The shown order of a list of options: every option of the case exactly once. */
function optionOrder(ids, options) {
  list(ids);
  const byId = new Map(options.map((o) => [o.id, o]));
  if (ids.length !== options.length || new Set(ids).size !== ids.length) fail();
  return ids.map((id) => byId.get(id) ?? fail());
}

const tabName = (v) => (typeof v === 'string' && /^[a-z]{1,20}$/.test(v) ? v : fail());

/** A chart's tab and choices not yet confirmed: each choice is an option of the patient's case, or null. */
function chartView(v, enc) {
  obj(v);
  const d = obj(v.decision);
  const pick = (id, options) => (id == null ? null : options.some((o) => o.id === id) ? id : fail());
  const dx = enc.c.diagnosis.options;
  return { tab: tabName(v.tab), decision: { dx: pick(d.dx, dx), cd: pick(d.cd, enc.c.conduct.options), hx: pick(d.hx, dx) } };
}

/** A finished case's result: plain data, checked where the end-of-shift summary and its bonus read it. */
function restoreResult(r) {
  obj(r);
  const points = int(r.points);
  if (points < 0 || !Number.isInteger(r.stars) || r.stars < 0 || r.stars > 3) fail();
  for (const k of ['dxOk', 'dxAcceptable', 'cdOk', 'harmful']) bool(r[k]);
  return structuredClone(r);
}
