# Shift time

Epic issue: [PLT-204](https://github.com/FilipeOliveira94/plantao/issues/204) · Slug: `shift-time`
Its issues are the epic issue's sub-issues on GitHub; this doc does not list them.

## Definition

What time costs during a shift: the clock, the queue, consultation budgets, waiting, test durations and events, as the player sees them.

## Decisions

- 2026-11-26: The shift has a fixed length and the queue builds up. A shift stays short in real time: about 10 to 15 minutes of play, never hours ([old roadmap, Decisions](../history/ROADMAP-phases.md)).
- 2026-11-27: The 12-hour shift clock is fictitious. Time is shown as clock times and bars (patience, consultation budget, test progress), never as scaled minutes. A row that adds or changes a time rule says how the player sees that time (PLT-14, PR #92; [#19 comment](https://github.com/FilipeOliveira94/plantao/issues/19)).
- 2026-11-27: The waiting penalty subtracts `excusedWait`, the time a random event took from the doctor (PLT-17, PR #97; [#96 comment](https://github.com/FilipeOliveira94/plantao/issues/96)).
- 2026-11-29: Quick (point-of-care) tests deduct consultation time, with game durations short enough that one quick test does not push a typical consultation past its target; the teaching text keeps the real turnaround times. Long tests do not advance the consultation: "⏳ Aguardar aqui" first suggests sending the patient back to the waiting room (Filipe, [#140 comment](https://github.com/FilipeOliveira94/plantao/issues/140)).

## Reports

- 2026-11-26, first playtest checked against the code: the time constraint did little. The shift had no end time; waiting cost points only past the Manchester target plus 15 minutes, capped at -40; only 8 of 23 cases had a critical window; of 6 random events only the lab delay changed anything. Time per patient was unclear: nothing showed a target, what the queue lost meanwhile, or the time breakdown afterwards ([old roadmap](../history/ROADMAP-phases.md)).

## User feedback

- 2026-11-26: new patients should show up as a popup (PLT-73).
- 2026-11-29 playtest: no way to skip time while tests run and nobody can be called; a patient waiting after their tests never gets impatient; quick tests run well over the consultation (PLT-140). The consultation clock should be bigger and central, fast-forward should show the time that passed, and pause should stop the music (PLT-144).

## Contributing factors

- Scoring reads waiting time, so every time rule changes the score ([progression](progression.md)). Each plan says how grading treats the time an effect costs.
- Case content sets critical windows and test durations ([case-library](case-library.md)).
- Deterioration while waiting belongs to [clinical-course](clinical-course.md).

## Limitations

- Per-case consultation time budgets (PLT-86) are not built: every case shares the unit's budget.

## Risks

- A time rule that is unfair to the score, or a clock shown in scaled minutes, misleads the player about what a real shift costs.
- Test durations shown to the player teach real turnaround times: a wrong one is medical content (`hi:medical-content`).
