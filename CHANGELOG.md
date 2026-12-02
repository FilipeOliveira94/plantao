# Changelog

What changed in each release of Plantão, newest first. The game itself shows these notes in Brazilian Portuguese, in "Novidades" (`src/data/changelog.js`). This file is written by hand in English when a release is cut (README, "Cut a release").

## v0.2.1 (2026-11-30)

### Added

- Splins, the shift's "lives": a wrong diagnosis or management costs one, a right case gives one back, and when they run out the coordinator takes over the shift.
- Every unit's shift has 5 patients, and Splins are always 60% of the patients (3 in a standard shift).
- A right answer shows its stars, points and a "Diagnóstico certeiro!" stamp at once, with a sound, and a streak of right answers earns a 🔥 on the top bar.
- Shift history: a look back at earlier shifts.
- An opening trailer on the first visit, ending in a resuscitation; it can be skipped and watched again later.
- A "Novidades" screen with what changed in each version, and the game's version on screen.

### Fixed

- The answer to the last question shows in the chart itself, where the player clicked.
- After picking a unit, the screen scrolls to the "Iniciar plantão" button on desktop too.
- On phones: each action shows its time cost, speech balloons stay put in the scene, and the achievements and how-to-play screens have a back button.
- "Expandir ficha" looks like a button, and a swipe up or down also opens and closes the chart.
- Sound and music play on iPhone again after the first tap.
- Text and buttons no longer show in blue on iPhone.
- In the shift report, a lost Splin stands apart from a gained one.

## v0.2.0 (2026-11-29)

### Added

- A career ladder with 10 titles, from Acadêmico(a) to Professor(a); returning players keep their XP and see once how their title changed.
- A shift in progress is saved: after a reload or a closed tab, it resumes where it stopped.
- A bigger consultation clock in the middle of the screen; pausing the shift also pauses the music.
- "Aguardar próximo" shows how far the clock moved and who in the queue was affected.
- "Expandir tudo / Recolher tudo" in the Exames tab, remembered for the next patients.
- Fairer scoring: a wrong diagnosis and management earn little XP, and satisfaction measures waiting only.
- The tutorial goes through the Exames tab before the decision.

### Fixed

- There is always a way to move time forward when the room is free and nothing is left to do.
- Patients back from their tests also lose patience when they wait too long.
- The decision button hides on the Decisão tab, and ordering a test no longer scrolls the list back to the top.
- Tutorial text in Portuguese with the right tab names; a clearer "Pular tutorial" button.
- Companions are drawn as who they are: mothers and grandmothers no longer show as men.

## v0.1.0 (2026-11-29)

### Added

- First release: shifts in 5 units, from a primary care clinic (UBS) to a pediatric ICU, with a queue ordered by triage priority.
- Tests that take time, random events, and follow-up visits with counter-referral letters.
- A working hypothesis before ordering tests, XP, levels and achievements.
- A guided first shift (tutorial), an isometric scene, sound effects and music for each unit.
- Progress saved in the browser, with export and import.

### Cases

- 23 cases: 8 internal medicine, 8 pediatrics and 7 pediatric ICU, not yet reviewed by a physician.
