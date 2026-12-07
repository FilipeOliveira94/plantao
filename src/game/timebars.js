// Time on screen (P2-02): what the bars show, as fractions in 0..1. No DOM: main.js draws them.
// The clock is fictitious (time.js), so the screen shows bars, percentages and clock times, never minutes.
import { scaledTarget, impatienceAt, leaveAt, recallLeaveAt, RECALL_IMPATIENCE, SOON_MARGIN } from './shift.js';
import { consultTarget } from './encounter.js';
import { SHIFT_MINUTES } from './time.js';

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const within = (m) => (m <= SHIFT_MINUTES ? m : null);

/** Consultation budget ("Tempo de consulta"): `left` is the share of the target still unused, `cut` the share an
 *  action costing `cost` consultation minutes would take now (never more than is left), `pct` the target used. */
export function consultBar(enc, cost = 0) {
  const goal = consultTarget(enc.c, enc.budgetScale);
  const left = clamp01(1 - enc.minutesSpent / goal);
  // leftMinutes: consultation minutes still in the target, for the screen reader's clock time (P2-11); never shown
  return { left, cut: Math.min(left, Math.max(0, cost) / goal), pct: Math.round((enc.minutesSpent / goal) * 100), over: enc.minutesSpent > goal, leftMinutes: Math.max(0, goal - enc.minutesSpent) };
}

// Wait thresholds keep the priority at arrival after a reclassification (P1-07), and a worsened patient never leaves.
const arrivalPr = (enc) => enc.arrivalPriority ?? enc.c.triage.priority;
const leaveFor = (enc) => (enc.deterioratedAt == null ? leaveAt(arrivalPr(enc)) : null);

/** Where a waiting patient stands: 'ok', 'late' (past the scaled Manchester target), 'impatient' or 'left'. */
export function waitStage(enc, now) {
  if (enc.status === 'left') return 'left';
  // out for tests (PLT-140): only the wait to be called back counts, once the results are ready
  if (enc.status === 'awaiting_results') return enc.recallFrom?.(now) != null && enc.recallImpatient ? 'impatient' : 'ok';
  if (enc.impatient) return 'impatient';
  if (enc.firstSeenAt == null && enc.arrivedAt != null && Math.min(now, SHIFT_MINUTES) - enc.arrivedAt > scaledTarget(arrivalPr(enc))) return 'late';
  return 'ok';
}
const STAGE_ORDER = ['ok', 'late', 'impatient', 'left'];

/** Patience bar for a patient never called: it drains from full at arrival to empty when they would leave
 *  (green, blue) or get impatient (the rest). `target` and `impatience` are marks on the bar, as fractions from its
 *  left: the fill's edge reaches them when the wait passes the scaled Manchester target or the impatience
 *  threshold. `impatience` is null when that threshold is the bar's end. Null once the patient was called. */
export function patienceBar(enc, now) {
  const from = enc.recallFrom?.(now);
  if (from != null) return recallBar(enc, from, now);
  if (enc.firstSeenAt != null || enc.arrivedAt == null) return null;
  const pr = arrivalPr(enc);
  const leave = leaveFor(enc);
  const end = leave ?? impatienceAt(pr);
  // like Shift.checkWaiting, a wait stops counting when the patient leaves or the shift ends
  const wait = Math.max(0, Math.min(now, enc.leftAt ?? now, SHIFT_MINUTES) - enc.arrivedAt);
  return {
    left: clamp01(1 - wait / end),
    target: clamp01(1 - scaledTarget(pr) / end),
    impatience: leave != null ? clamp01(1 - impatienceAt(pr) / end) : null,
    stage: waitStage(enc, now),
    // the same thresholds as clock minutes, for screen readers (P2-11); null when it falls after the end of the shift
    at: {
      target: within(enc.arrivedAt + scaledTarget(pr)),
      impatience: within(enc.arrivedAt + impatienceAt(pr)),
      leave: leave != null ? within(enc.arrivedAt + leave) : null,
    },
  };
}

/** The same bar for the wait to be called back once results are ready (PLT-140): it drains from full when the last
 *  result was ready to empty when the patient would leave (green, blue) or get impatient (the rest). No Manchester
 *  target mark: that target is for the first contact. `recall` marks it for the screen. */
function recallBar(enc, from, now) {
  const leave = enc.deterioratedAt == null ? recallLeaveAt(arrivalPr(enc)) : null;
  const end = leave ?? RECALL_IMPATIENCE;
  const wait = Math.max(0, Math.min(now, SHIFT_MINUTES) - from);
  return {
    recall: true,
    left: clamp01(1 - wait / end),
    target: null,
    impatience: leave != null ? clamp01(1 - RECALL_IMPATIENCE / end) : null,
    stage: enc.recallImpatient ? 'impatient' : 'ok',
    at: { target: null, impatience: within(from + RECALL_IMPATIENCE), leave: leave != null ? within(from + leave) : null },
  };
}

/** The queue at a glance (P2-10, the phone's waiting button): how many are waiting, how many are impatient and how
 *  many are about to leave (within SOON_MARGIN of leaving unseen). Each patient counts once, in the worse bucket. */
export function queueSummary(queue, now) {
  let impatient = 0, leaving = 0;
  for (const e of queue) {
    // a patient waiting to be called back with results ready (PLT-140) counts on that wait
    const from = e.recallFrom?.(now);
    const recall = from != null;
    const limit = recall ? (e.deterioratedAt == null ? recallLeaveAt(arrivalPr(e)) : null) : leaveFor(e);
    const start = recall ? from : e.arrivedAt;
    const wait = Math.min(now, SHIFT_MINUTES) - start;
    const waiting = recall || (e.status === 'waiting' && e.firstSeenAt == null);
    // like Shift.queuePaid: a threshold past the end of the shift never fires, so nobody is about to leave then
    if (waiting && limit != null && wait > limit - SOON_MARGIN && start + limit < SHIFT_MINUTES) leaving++;
    else if (recall ? e.recallImpatient : e.impatient && e.firstSeenAt == null) impatient++;
  }
  return { waiting: queue.length, impatient, leaving };
}

/** Share of a test's wait already past: 0 when ordered, 1 when the result is ready. */
export function examProgress(rec, now) {
  if (rec.readyAt <= now) return 1;
  const from = rec.requestedAt ?? now;
  return clamp01((now - from) / (rec.readyAt - from));
}

/** Stage of every patient still waiting, before a clock jump (see jumpImpact): never called, or out for tests, whose
 *  wait to be called back may start and pass a threshold inside the jump (PLT-140). */
export const waitSnapshot = (shift) => new Map(shift.encounters
  .filter((e) => (e.status === 'waiting' && e.firstSeenAt == null && e.arrivedAt <= shift.clock) || e.status === 'awaiting_results')
  .map((e) => [e, waitStage(e, shift.clock)]));

/** Who in the queue a clock jump moved to a worse stage: [{ enc, stage }], worst stage first. */
export function jumpImpact(shift, before) {
  const out = [];
  for (const [e, was] of before) {
    const now = waitStage(e, shift.clock);
    if (STAGE_ORDER.indexOf(now) > STAGE_ORDER.indexOf(was)) out.push({ enc: e, stage: now });
  }
  return out.sort((a, b) => STAGE_ORDER.indexOf(b.stage) - STAGE_ORDER.indexOf(a.stage));
}
