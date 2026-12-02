# Case library

Epic issue: [PLT-207](https://github.com/FilipeOliveira94/plantao/issues/207) · Slug: `case-library`
Its issues are the epic issue's sub-issues on GitHub; this doc does not list them.

## Definition

Which clinical cases exist, how they vary, and the content rules and physician review that keep them correct.

## Decisions

- 2026-11-26: Twenty cases per specialty, not ten (PLT-48; [old roadmap, Decisions](../history/ROADMAP-phases.md)).
- 2026-11-26: Endless random cases are long-term and not scheduled: a major change for an established product (PLT-80).
- 2026-11-29: New cases are written for a specific unit, so each unit's pool overlaps little or not at all with the others; the existing cases keep their `settings` (Filipe, [#48 comment](https://github.com/FilipeOliveira94/plantao/issues/48)).
- 2026-11-30: Before v1.0, case variants (PLT-179) vary the existing cases instead of generating new ones; AI-generated cases (PLT-80) come after v1.0.
- 2026-11-30: Physician review of every case, by a physician of its specialty, gates v1.0 (PLT-181; `docs/REVIEW-STATUS.md`). MVP releases (v0.x) may ship cases pending review. Agents add cases as `pending` and never mark one reviewed.

## Reports

- 2026-11-26: `AGENTS.md` said 14 cases; there were 23 (8 internal medicine, 8 pediatrics, 7 PICU). Fixed in #7.
- 2026-11-29: UBS and UPA shared 10 of UBS's 11 cases, because `casesFor(specialty, unit.type)` matches each case's `settings` ([#48 comment](https://github.com/FilipeOliveira94/plantao/issues/48)).

## User feedback

- 2026-11-27: unrelated complaints that mislead the diagnosis (PLT-111).
- 2026-11-29: cases by unit, with little or no overlap (PLT-48).
- 2026-11-30: randomized cases built from the same cases, before v1.0 (PLT-179). The first UBS shift had 4 patients though Splins promised at least 3 of 5; the UBS internal-medicine pool gets 4 new cases plus a follow-up (PLT-192).

## Contributing factors

- The v1.0 gate depends on physician reviewers' time ([release](release.md)).
- Answer options and their explanations are written with the case ([answers](answers.md)); the course of a case over care is [clinical-course](clinical-course.md).

## Limitations

- 0 of 23 cases are reviewed by a physician (`docs/REVIEW-STATUS.md`).
- Three specialties only; new specialties (PLT-53) come after v1.0.

## Risks

- Invented findings, results, doses or management in correct content (`hi:medical-content`). Every case cites its references; when unsure, leave it out and add a `TODO(medical review)`.
