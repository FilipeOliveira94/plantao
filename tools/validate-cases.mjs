// Validates clinical case integrity. Usage: node tools/validate-cases.mjs
import { CASES } from '../src/data/cases/index.js';
import { EXAMS, EXAM_CATS, UNIT_TYPES, UNITS, SPECIALTIES, TRIAGE, QUICK_TEST_MAX } from '../src/data/catalog.js';
import { LEVELS } from '../src/game/progress.js';
import { actionTarget, focusedMinutes, THINKING_ALLOWANCE } from '../src/game/encounter.js';
import { distractorMix } from './distractor-mix.mjs';
import { correctOption } from '../src/game/answers.js';
import { deteriorationIssues } from './deterioration-rules.mjs';
import { contentIssues } from './content-rules.mjs';

// Figures the renderer draws (P2-16) and the companion roles that set one.
const FIGURES = ['f', 'm'];
const ROLE_FIGURE = { 'mãe': 'f', 'avó': 'f', 'filha': 'f', 'pai': 'm', 'avô': 'm', 'filho': 'm' };

const errors = [];
const warn = [];
const err = (id, msg) => errors.push(`[${id}] ${msg}`);

for (const [ex, e] of Object.entries(EXAMS)) if (!EXAM_CATS.includes(e.cat)) err(ex, `test has no valid category: ${e.cat}`);
for (const [ex, e] of Object.entries(EXAMS)) if (e.poc && e.minutes > QUICK_TEST_MAX) err(ex, `quick test takes ${e.minutes} min, over QUICK_TEST_MAX (${QUICK_TEST_MAX})`);
// Option balance: the correct option should not stand out by length (P1-02).
// Warnings until P1-03 rebalances the distractors; then set BALANCE_IS_ERROR to true.
const BALANCE_IS_ERROR = false;
const LONGEST_MARGIN = 1.2; // correct is the longest and at least 20% longer than every other option
const SHORT_RATIO = 0.6; // the other options average less than 60% of the correct one's length
const balanced = { off: 0, total: 0 };
const balance = (id, msg) => (BALANCE_IS_ERROR ? err(id, msg) : warn.push(`[${id}] ${msg}`));
// Distractor mix: 2 plausible and 1 or 2 clearly wrong per list, at most 5 options (P1-10, tools/distractor-mix.mjs).
// An error since every case is tagged (P1-10); a malformed tag is always an error.
const MIX_IS_ERROR = true;
const mixed = { off: 0 };
const mixIssue = (id, msg) => (MIX_IS_ERROR ? err(id, msg) : warn.push(`[${id}] ${msg}`));

function optionBalance(block) {
  const correct = correctOption(block);
  const others = block.options.filter((o) => o !== correct);
  if (!correct || !others.length) return [];
  const len = correct.label.length;
  const longestOther = Math.max(...others.map((o) => o.label.length));
  const meanOther = others.reduce((s, o) => s + o.label.length, 0) / others.length;
  const issues = [];
  if (len >= longestOther * LONGEST_MARGIN) issues.push(`correct is the longest by ${Math.round((len / longestOther - 1) * 100)}% (${len} vs ${longestOther} chars)`);
  if (meanOther < len * SHORT_RATIO) issues.push(`others average ${Math.round((meanOther / len) * 100)}% of its length`);
  return issues;
}

const ids = new Set();
for (const c of CASES) {
  const id = c.id || '(sem id)';
  if (ids.has(id)) err(id, 'duplicate id');
  ids.add(id);
  if (!SPECIALTIES[c.specialty]) err(id, `invalid specialty: ${c.specialty}`);
  if (!['new', 'follow_up'].includes(c.type)) err(id, `invalid type: ${c.type}`);
  for (const s of c.settings || []) if (!UNIT_TYPES[s]) err(id, `invalid setting: ${s}`);
  if (!c.settings?.length) err(id, 'no settings');
  if (!TRIAGE[c.triage?.priority]) err(id, `invalid priority: ${c.triage?.priority}`);
  if (!c.opening) err(id, 'missing opening line');
  const sp = c.patient?.speaker;
  if (sp !== undefined && !['patient', 'companion'].includes(sp)) err(id, `invalid patient.speaker: ${sp}`);
  if (sp === 'companion' && !c.patient.companion) err(id, 'patient.speaker is companion but there is no companion');
  // Figure (P2-16): how the renderer draws a character, 'f' or 'm'. It must match the patient's sex
  // and the role in the companion's name ("Jéssica (mãe)"), so a mother is never drawn as a man.
  const pt = c.patient || {};
  if (!FIGURES.includes(pt.look?.figure)) err(id, `invalid patient.look.figure: ${pt.look?.figure}`);
  else if (pt.sex && pt.look.figure !== pt.sex.toLowerCase()) err(id, `patient.look.figure ${pt.look.figure} does not match sex ${pt.sex}`);
  if (pt.companion) {
    const fig = pt.companion.look?.figure;
    const role = pt.companion.name?.match(/\(([^)]+)\)/)?.[1];
    if (!FIGURES.includes(fig)) err(id, `invalid patient.companion.look.figure: ${fig}`);
    else if (!ROLE_FIGURE[role]) err(id, `companion role "${role}" has no figure in ROLE_FIGURE (validate-cases): add it`);
    else if (fig !== ROLE_FIGURE[role]) err(id, `companion figure ${fig} does not match role "${role}"`);
  }
  if (!c.teaching || c.teaching.length < 80) err(id, 'teaching missing or too short');
  if (!c.references?.length) err(id, 'no references');
  // Time fit (game balance, not clinical validation): the key items must fit the case's consultation
  // target and its time-critical window, or a focused player could not avoid the penalty. The window counts
  // consultation time with thinking (P1-12), so the key items plus the thinking allowance must fit it.
  if (c.consultMinutes !== undefined && !(Number.isInteger(c.consultMinutes) && c.consultMinutes > 0)) err(id, `consultMinutes must be a positive integer: ${c.consultMinutes}`);
  else if (TRIAGE[c.triage?.priority] && c.questions && c.physical) {
    // waiting in the room for a quick test is consultation time (PLT-140): the longest key one, as tests run together
    const quick = Math.max(0, ...Object.entries(c.exams || {}).filter(([eid, x]) => EXAMS[eid]?.poc && x.relevance === 'key' && !x.brought).map(([eid]) => EXAMS[eid].minutes));
    const focused = focusedMinutes(c) + quick;
    const plus = quick ? ` (with a ${quick}-min key quick test)` : '';
    if (focused > actionTarget(c)) err(id, `key items take ${focused} min${plus}, over the ${actionTarget(c)}-min consultation target for actions`);
    if (c.timeCritical && focused + THINKING_ALLOWANCE > c.timeCritical.minutes) err(id, `key items take ${focused} min${plus} plus ${THINKING_ALLOWANCE} of thinking, over the ${c.timeCritical.minutes}-min time-critical window`);
  }
  // generic (DCB) drug names only, no ® or ™ (P0-06, docs/MEDICAL-CONTENT.md rule 9, tools/content-rules.mjs)
  for (const m of contentIssues(c)) err(id, m);
  if (c.type === 'follow_up' && !c.previousNote) warn.push(`[${id}] follow-up without previousNote`);

  const qids = new Set();
  for (const q of c.questions || []) {
    if (qids.has(q.id)) err(id, `duplicate question: ${q.id}`);
    qids.add(q.id);
    if (!q.q || !q.a || !q.cat) err(id, `incomplete question: ${q.id}`);
  }
  for (const q of c.questions || []) if (q.requires && !qids.has(q.requires)) err(id, `question ${q.id} requires missing ${q.requires}`);
  if ((c.questions || []).length < 5) warn.push(`[${id}] few questions (${c.questions.length})`);
  if (!(c.questions || []).some((q) => q.key)) err(id, 'no key question');

  for (const p of c.physical || []) if (!p.label || !p.finding) err(id, `incomplete physical exam item: ${p.id}`);

  for (const [ex, data] of Object.entries(c.exams || {})) {
    if (!EXAMS[ex]) err(id, `test not in catalog: ${ex}`);
    if (!['key', 'useful', 'neutral', 'unnecessary'].includes(data.relevance)) err(id, `invalid relevance in ${ex}`);
    // a key test must be available in at least one of the case settings
    if (data.relevance === 'key' && !data.brought) {
      const avail = c.settings.filter((s) => UNIT_TYPES[s].exams.includes(ex));
      if (!avail.length) err(id, `key test ${ex} unavailable in every setting`);
      else if (avail.length < c.settings.length) warn.push(`[${id}] key test ${ex} unavailable in: ${c.settings.filter((s) => !avail.includes(s)).join(', ')}`);
    }
  }

  for (const k of ['diagnosis', 'conduct']) {
    const block = c[k];
    if (!block?.options?.length) { err(id, `${k} has no options`); continue; }
    const oids = block.options.map((o) => o.id);
    if (new Set(oids).size !== oids.length) err(id, `${k}: duplicate option ids`);
    if (block.options.length < 4) warn.push(`[${id}] ${k} has fewer than 4 options`);
    if (block.options.some((o) => typeof o.label !== 'string' || !o.label)) { err(id, `${k}: option without a label`); continue; }
    const unbalanced = optionBalance(block);
    if (unbalanced.length) { balanced.off++; balance(id, `${k} unbalanced: ${unbalanced.join('; ')}`); }
    balanced.total++;
    const { schema, mix } = distractorMix(block);
    for (const m of schema) err(id, `${k}: ${m}`);
    if (mix.length) { mixed.off++; mixIssue(id, `${k} distractor mix: ${mix.join('; ')}`); }
  }
  if (c.conduct?.options?.length && correctOption(c.conduct)?.harmful) err(id, 'correct conduct is marked harmful');

  // deterioration while waiting (P1-07, tools/deterioration-rules.mjs); its lists get the same balance warning
  for (const m of deteriorationIssues(c)) err(id, m);
  for (const k of ['diagnosis', 'conduct']) {
    const block = c.deterioration?.[k];
    if (!block?.options?.length || block.options.some((o) => typeof o.label !== 'string')) continue;
    const unbalanced = optionBalance(block);
    if (unbalanced.length) { balanced.off++; balance(id, `deterioration ${k} unbalanced: ${unbalanced.join('; ')}`); }
    balanced.total++;
  }
}

for (const m of [...contentIssues(EXAMS, 'EXAMS'), ...contentIssues(UNITS, 'UNITS')]) err('catalog', m);

// every unit unlocks at a level the career screen shows
for (const u of UNITS) {
  if (!Number.isInteger(u.unlockLevel) || u.unlockLevel < 1 || u.unlockLevel > LEVELS.length) err(u.id, `unlockLevel ${u.unlockLevel} is outside 1..${LEVELS.length}`);
}

// coverage: every unit × specialty combination needs cases
for (const u of UNITS) for (const s of u.specialties) {
  const n = CASES.filter((c) => c.specialty === s && c.settings.includes(u.type)).length;
  if (!n) err(u.id, `no cases for ${s}`);
  else if (n < 3) warn.push(`[${u.id}] only ${n} case(s) for ${s}`);
}

console.log(`${CASES.length} cases checked.`);
console.log(`Option balance: ${balanced.off} of ${balanced.total} option lists give the answer away by length.`);
console.log(`Distractor mix: ${mixed.off} of ${balanced.total} option lists are off the mix.`);
if (warn.length) console.log(`\nWarnings (${warn.length}):\n  ` + warn.join('\n  '));
if (errors.length) { console.error(`\nErrors (${errors.length}):\n  ` + errors.join('\n  ')); process.exit(1); }
console.log('\nOK, no errors.');
