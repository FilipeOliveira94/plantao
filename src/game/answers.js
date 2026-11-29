// The answer of an option list (P0-05): each option's `kind` is the only record of which option is correct and
// which are acceptable (docs/MEDICAL-CONTENT.md, "Distractor kinds"). Pure functions, no DOM.

/** The option with `kind: 'correct'` (validate-cases requires exactly one per list). */
export const correctOption = (block) => block.options.find((o) => o.kind === 'correct');

/** The id of the correct option. */
export const correctId = (block) => correctOption(block)?.id;

/** The ids of the options with `kind: 'acceptable'` (none on most lists). */
export const acceptableIds = (block) => block.options.filter((o) => o.kind === 'acceptable').map((o) => o.id);
