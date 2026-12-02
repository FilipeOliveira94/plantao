# Answers

Epic issue: [PLT-206](https://github.com/FilipeOliveira94/plantao/issues/206) · Slug: `answers`
Its issues are the epic issue's sub-issues on GitHub; this doc does not list them.

## Definition

How the game asks for the player's diagnosis and management, keeps the choices fair, and explains each option afterwards.

## Decisions

- 2026-11-26: Distractors: one or two clearly wrong options, two plausible ones and one right one (PLT-72).
- 2026-11-26: When the distractor rebalance is done, `BALANCE_IS_ERROR` in `tools/validate-cases.mjs` turns the option-balance check into a CI failure ([#11 comment](https://github.com/FilipeOliveira94/plantao/issues/11)).
- 2026-11-26: Diagnosis by search (PLT-49) comes as a harder mode; the normal mode keeps five options ([#49 comment](https://github.com/FilipeOliveira94/plantao/issues/49)).
- 2026-11-28: The correct option is tagged with a kind too (`correct`, `acceptable`); after PLT-126 the kind is the only record.
- 2026-12-02: "Why each wrong option is wrong" (P3-06, #34) is merged into comments on every option (PLT-120), which covers it ([epics migration](../history/epics-migration.md), Q1).

## Reports

- 2026-11-26, first playtest checked against the code: the correct answer was always first or longest. In all 23 cases the correct management was option 1 and the longest; the correct diagnosis was option 1 in 20 of 23 and the longest in 20 of 23, with no shuffle. Asking every question and doing every exam cost 2 minutes each and lost only a 15-point bonus ([old roadmap](../history/ROADMAP-phases.md)).

## User feedback

- 2026-11-28: a comment on every option saying why it is right or wrong (PLT-120).
- 2026-11-29: the answer to a question showed on the left while players looked at the right (PLT-169).

## Contributing factors

- Options and their explanations are case content ([case-library](case-library.md)) and follow `docs/MEDICAL-CONTENT.md`.
- Player-wide answer stats belong to [community](community.md) (PLT-44).

## Limitations

- Management is chosen from options; structured prescribing (PLT-50) is not built.

## Risks

- An option or its explanation that is clinically wrong (`hi:medical-content`). Distractors may carry plausible invented numbers; the correct content may not.
- When some options get a tag and others not, the plan offers tagging every option.
