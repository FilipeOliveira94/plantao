// Validator rules for a case's deterioration path (P1-07). Schema: docs/MEDICAL-CONTENT.md, "Deterioration while
// waiting". Used by tools/validate-cases.mjs; tested by tools/test-deterioration-rules.mjs. Every message is an error.
import { TRIAGE } from '../src/data/catalog.js';
import { actionTarget, focusedMinutes, THINKING_ALLOWANCE } from '../src/game/encounter.js';
import { worsenedCase } from '../src/game/deterioration.js';
import { distractorMix } from './distractor-mix.mjs';

const FIELDS = ['priority', 'vitals', 'note', 'complaint', 'opening', 'questions', 'physical', 'exams', 'reassess', 'diagnosis', 'conduct', 'teaching', 'references'];
const EXAM_FIELDS = ['result', 'note'];
const text = (v) => typeof v === 'string' && v.trim().length > 0;
const isObject = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** Checks one option list of the path: ids, correct and acceptable present, labels, and the P1-10 kind mix. */
function listIssues(k, block) {
  if (!block?.options?.length) return [`deterioration ${k} has no options`];
  const out = [];
  const oids = block.options.map((o) => o.id);
  if (new Set(oids).size !== oids.length) out.push(`deterioration ${k}: duplicate option ids`);
  if (!oids.includes(block.correct)) out.push(`deterioration ${k}.correct (${block.correct}) is not among the options`);
  for (const a of block.acceptable || []) if (!oids.includes(a)) out.push(`deterioration ${k}.acceptable ${a} does not exist`);
  if (block.options.some((o) => !text(o.label))) out.push(`deterioration ${k}: option without a label`);
  const { schema, mix } = distractorMix(block);
  for (const m of schema) out.push(`deterioration ${k}: ${m}`);
  if (mix.length) out.push(`deterioration ${k} distractor mix: ${mix.join('; ')}`);
  return out;
}

/** Every problem with case `c`'s deterioration path, as messages; [] when it has none or it is valid. */
export function deteriorationIssues(c) {
  const d = c.deterioration;
  if (d === undefined) return [];
  if (!isObject(d)) return ['deterioration must be an object'];
  const out = [];
  for (const f of Object.keys(d)) if (!FIELDS.includes(f)) out.push(`deterioration has an unknown field: ${f}`);

  // who may worsen: a new visit that is not already red
  const base = c.triage?.priority;
  if (base === 'red') out.push('a red case cannot worsen in priority: no deterioration path');
  if (c.type !== 'new') out.push('a follow-up visit has no deterioration path');
  if (!TRIAGE[d.priority]) out.push(`deterioration priority is invalid: ${d.priority}`);
  else if (TRIAGE[base] && TRIAGE[d.priority].order >= TRIAGE[base].order) out.push(`deterioration priority (${d.priority}) must be more urgent than the triage priority (${base})`);

  // the same vital signs as at triage, each filled in
  const want = Object.keys(c.triage?.vitals || {}).sort().join(',');
  if (!isObject(d.vitals)) out.push('deterioration vitals missing');
  else {
    if (Object.keys(d.vitals).sort().join(',') !== want) out.push(`deterioration vitals must list the triage signs (${want}), got ${Object.keys(d.vitals).sort().join(',')}`);
    for (const [k, v] of Object.entries(d.vitals)) if (!text(v)) out.push(`deterioration vitals ${k} is empty`);
  }
  if (!text(d.note)) out.push('deterioration note (the nursing reassessment) missing');
  for (const f of ['complaint', 'opening']) if (d[f] !== undefined && !text(d[f])) out.push(`deterioration ${f} is empty`);
  if (!text(d.teaching) || d.teaching.length < 80) out.push('deterioration teaching missing or too short');
  if (!Array.isArray(d.references) || !d.references.length || !d.references.every(text)) out.push('deterioration has no references');

  // overrides name items the case has
  const overrides = (field, items, label) => {
    if (d[field] === undefined) return;
    if (!isObject(d[field])) { out.push(`deterioration ${field} must be an object`); return; }
    const ids = new Set((items || []).map((x) => x.id));
    for (const [id, v] of Object.entries(d[field])) {
      if (!ids.has(id)) out.push(`deterioration ${label} ${id} is not in the case`);
      else if (!text(v)) out.push(`deterioration ${label} ${id} is empty`);
    }
  };
  overrides('questions', c.questions, 'question');
  overrides('physical', c.physical, 'physical item');
  if (d.exams !== undefined) {
    if (!isObject(d.exams)) out.push('deterioration exams must be an object');
    else for (const [id, v] of Object.entries(d.exams)) {
      const ex = c.exams?.[id];
      if (!ex) out.push(`deterioration exam ${id} is not in the case`);
      else if (ex.brought) out.push(`deterioration exam ${id} was brought by the patient: its result cannot change`);
      else if (!isObject(v) || !text(v.result) || Object.keys(v).some((f) => !EXAM_FIELDS.includes(f))) out.push(`deterioration exam ${id} must give a result (and an optional note) only`);
    }
  }
  if (!text(d.reassess) || !(c.physical || []).some((p) => p.id === d.reassess)) out.push(`deterioration reassess must name a physical exam item of the case: ${d.reassess}`);

  // the worsened lists, like any list
  for (const k of ['diagnosis', 'conduct']) out.push(...listIssues(k, d[k]));
  if (d.conduct?.options?.find((o) => o.id === d.conduct.correct)?.harmful) out.push('deterioration correct conduct is marked harmful');

  // time fit of the worsened case (game balance, like the case itself in validate-cases)
  if (!out.length) {
    const w = worsenedCase(c);
    const focused = focusedMinutes(w);
    if (focused > actionTarget(w)) out.push(`worsened case: key items take ${focused} min, over the ${actionTarget(w)}-min consultation target for actions`);
    if (w.timeCritical && focused + THINKING_ALLOWANCE > w.timeCritical.minutes) out.push(`worsened case: key items take ${focused} min plus ${THINKING_ALLOWANCE} of thinking, over the ${w.timeCritical.minutes}-min time-critical window`);
  }
  return out;
}
