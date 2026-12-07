# Progression

Epic issue: [PLT-205](https://github.com/FilipeOliveira94/plantao/issues/205) · Slug: `progression`
Its issues are the epic issue's sub-issues on GitHub; this doc does not list them.

## Definition

What the player earns from play, from a case's score and Splins up to career titles, unlocks, goals, the logbook and the shift history.

## Decisions

- 2026-11-26: Career stats come after the MVP, not in v0.x (PLT-82; [old roadmap, Decisions](../history/ROADMAP-phases.md)).
- 2026-11-26: Difficulty follows the career title, not a separate mode: an intern does not run the ICU alone (PLT-35).
- 2026-11-29: Career stats read from the per-shift history (PLT-149), not from the save alone ([#82 comment](https://github.com/FilipeOliveira94/plantao/issues/82)).
- 2026-11-30: Every unit's shift has 5 patients, and Splins are always 60% of the patients: 3 in a standard shift (PLT-191, PR #193).
- 2026-12-06: The daily shift opens at level 2 (PLT-31). The day's seed shuffles every unit and the daily is the first one the player has open, so players who share that unit share the shift; one attempt a day, and leaving it uses the attempt; the shared result has no link (PLT-32).
- 2026-12-06: Three difficulty tiers by title (PLT-35). Acadêmico(a) and Interno(a) play supervised: every highlight, 25% more consultation time, and a preceptor review that stops a harmful conduct once per patient, on by default and turned off only after a "physicians only" confirmation. Residents get board highlights only, the standard time and an optional preceptor. Assistente and above get no highlight, 15% less time and no preceptor. Time-critical windows never change. The tier is fixed when a shift starts. The high-acuity gate (PICU and arrest cases need a title) moved to PLT-233, which waits for more cases or case variants.
- 2026-12-07: Spaced review of missed cases (PLT-63) leaves v0.3.0 for later work, after v1.0 (Filipe). Its plan is a comment on [#63](https://github.com/FilipeOliveira94/plantao/issues/63).

## Reports

- 2026-11-26, first playtest checked against the code: levels 2 and 3 unlocked units and levels 4 to 8 unlocked nothing; a locked card said only "unlocks at level N" ([old roadmap](../history/ROADMAP-phases.md)).
- 2026-11-26, raised by Filipe after planning the logbook: nothing brought the player back the next day. Levels only add up, and the top level was the end. Only a daily shift (PLT-32) and its streak work on a daily rhythm; goals (PLT-62), review of missed cases (PLT-63) and progress past the top level (PLT-64) followed.

## User feedback

- 2026-11-26: a longer level ladder, from Acadêmico to Professor (PLT-74). The career screen should show stats: average time per shift, success rate, progress, usage and completion (PLT-82).
- 2026-11-29 playtest: scores were too positive (2 of 5 wrong diagnoses and 4 of 5 wrong managements still gave +609 XP); satisfaction stayed at 100 despite errors; shift-wide badges unlocked with patients left unseen (PLT-141). Players asked for instant rewards on right answers (PLT-146) and a history of past shifts (PLT-149).
- 2026-11-30: a lost Splin was hard to spot on the report (PLT-191).

## Contributing factors

- Waiting and test time feed the score ([shift-time](shift-time.md)).
- Everything earned lives in the local save ([player-data](player-data.md)); a new save field must be known to `fresh()` and `normalize` in `src/game/progress.js`.
- Online rankings and shared stats belong to [community](community.md).

## Limitations

- Progress is local to one browser until accounts exist (PLT-45).

## Risks

- A gated control that does not say why it is locked, in visible text, reads as a bug.
- Rewards that do not reflect mistakes teach the wrong lesson.
