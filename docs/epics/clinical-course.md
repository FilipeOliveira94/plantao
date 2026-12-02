# Clinical course

Epic issue: [PLT-208](https://github.com/FilipeOliveira94/plantao/issues/208) · Slug: `clinical-course`
Its issues are the epic issue's sub-issues on GitHub; this doc does not list them.

## Definition

How a patient's condition changes over care: deterioration, stages, consequences of choices, death, intercurrences, disposition and follow-up.

## Decisions

- 2026-11-26: Care comes in stages (PLT-76) instead of one plan with everything at once; the working hypothesis before lab and imaging (PLT-16) is its first stage boundary ([old roadmap, User feedback 2026-11-26](../history/ROADMAP-phases.md)).
- 2026-11-26: Every case gets a disposition step, transfer included in every case so it is not obvious; a wrong disposition caps the score (PLT-52).
- 2026-11-30: Cardiac arrest and intercurrences come after v1.0 (Filipe's release rule, [old roadmap, Releases](../history/ROADMAP-phases.md)).

## Reports

None yet.

## User feedback

- 2026-11-26: continuity of care instead of one plan with everything at once (PLT-76); intercurrences in the ICU and the ER (PLT-78); cases that get worse, up to cardiac arrest (PLT-79); wrong choices that play out, up to death (PLT-77, PLT-165); transfer as an outcome, scored as critical (PLT-52).

## Contributing factors

- Worsening while waiting depends on the shift clock ([shift-time](shift-time.md)).
- Every stage, outcome and disposition is case content ([case-library](case-library.md)).

## Limitations

- A case ends at the first decision: there are no stages, no consequences played out and no death yet. Follow-ups across shifts (PLT-51) are not built.

## Risks

- A course of illness, a deterioration or a death that does not follow the evidence (`hi:medical-content`).
- Death and cardiac arrest on screen need care with tone; the age rating (PLT-123) reads them.
