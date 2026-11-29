// Option kinds (P1-10): each diagnosis and conduct list has one correct option, two plausible distractors and
// one or two clearly wrong ones, at most MAX_OPTIONS options in all. Every option carries a kind; the kind is the
// only record of the answer (P0-05, src/game/answers.js): exactly one option is 'correct', any number are
// 'acceptable', and both sit outside the mix. Definitions: docs/MEDICAL-CONTENT.md, rule 6. Used by
// tools/validate-cases.mjs and tools/deterioration-rules.mjs.
export const DISTRACTOR_KINDS = ['plausible', 'clearly-wrong'];
export const OPTION_KINDS = ['correct', 'acceptable', ...DISTRACTOR_KINDS];
export const MAX_OPTIONS = 5;
// block fields that recorded the answer before P0-05; the kinds replace them
export const RETIRED_FIELDS = ['correct', 'acceptable'];

/** Checks one option list. `schema` holds malformed tags (always errors): an unknown kind, no option or several
 *  options of kind 'correct', or a retired `correct`/`acceptable` field. `mix` holds a wrong count or a missing
 *  tag (also errors since P1-10 tagged every case). */
export function distractorMix(block) {
  const schema = [];
  const mix = [];
  for (const f of RETIRED_FIELDS) if (f in block) schema.push(`the \`${f}\` field is retired, the option kinds record the answer (P0-05)`);
  const count = { plausible: 0, 'clearly-wrong': 0 };
  const corrects = [];
  const untagged = [];
  for (const o of block.options) {
    if (o.kind === undefined) untagged.push(o.id);
    else if (!OPTION_KINDS.includes(o.kind)) schema.push(`${o.id} has an unknown kind: ${o.kind}`);
    else if (o.kind === 'correct') corrects.push(o.id);
    else if (o.kind !== 'acceptable') count[o.kind]++;
  }
  if (!corrects.length) schema.push('no option has kind correct');
  else if (corrects.length > 1) schema.push(`${corrects.length} options have kind correct (${corrects.join(', ')}), needs exactly 1`);
  if (untagged.length) mix.push(`no kind on ${untagged.join(', ')}`);
  if (count.plausible !== 2) mix.push(`${count.plausible} plausible, needs 2`);
  const wrong = count['clearly-wrong'];
  if (wrong < 1 || wrong > 2) mix.push(`${wrong} clearly wrong, needs 1 or 2`);
  if (block.options.length > MAX_OPTIONS) mix.push(`${block.options.length} options, over the cap of ${MAX_OPTIONS}`);
  return { schema, mix };
}
