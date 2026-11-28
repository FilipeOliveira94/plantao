// Deterioration while waiting (P1-07). A case may carry one `deterioration` path (schema in
// docs/MEDICAL-CONTENT.md): a patient still waiting for first contact past their priority's point worsens, and
// nursing reclassifies them. The point is game balance on the internal clock, not a claim about how fast a disease
// moves: the clinical content (what changes and what the right answer becomes) lives in the case, with references.
// No DOM; Shift.checkWaiting decides when, Encounter.deteriorate swaps the case in play.
import { impatienceAt } from './waiting.js';

/** Internal minutes past the impatience threshold at which a patient on a case with a path worsens
 *  (10 internal minutes are shown as 40 on the 12-hour clock). */
export const DETERIORATION_MARGIN = 10;

/** Wait for first contact, in internal minutes, past which a patient of this priority (at arrival) worsens. */
export const deteriorateAt = (priority) => impatienceAt(priority) + DETERIORATION_MARGIN;

/**
 * The case as it stands after its deterioration path, or null when it has none. A new object: the case as written
 * is never changed. Same id, so progress and reports still name the case.
 * - triage: the path's priority and vital signs (and complaint, when given); the triage note stays, and the
 *   nursing reassessment note is `triage.reassessment`
 * - opening, question answers, physical findings and test results: the path's overrides, by id; a test keeps its
 *   relevance. The reassessment item becomes a key item.
 * - diagnosis and conduct: the path's own lists
 * - references: the case's, then the path's, without repeats. `teaching` stays the case's; the path's is
 *   `deterioration.teaching`, shown after it.
 */
export function worsenedCase(base) {
  const d = base.deterioration;
  if (!d) return null;
  const exams = {};
  for (const [id, ex] of Object.entries(base.exams || {})) exams[id] = d.exams?.[id] ? { ...ex, ...d.exams[id] } : ex;
  return {
    ...base,
    triage: { ...base.triage, priority: d.priority, vitals: { ...d.vitals }, complaint: d.complaint ?? base.triage.complaint, reassessment: d.note },
    opening: d.opening ?? base.opening,
    questions: base.questions.map((q) => (d.questions?.[q.id] ? { ...q, a: d.questions[q.id] } : q)),
    physical: base.physical.map((p) => {
      const finding = d.physical?.[p.id] ?? p.finding;
      const key = p.id === d.reassess ? true : p.key;
      return finding === p.finding && key === p.key ? p : { ...p, finding, key };
    }),
    exams,
    diagnosis: d.diagnosis,
    conduct: d.conduct,
    references: [...new Set([...base.references, ...d.references])],
  };
}
