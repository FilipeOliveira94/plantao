# Changelog

What changed in each release of Plantão, newest first. The game itself shows these notes in Brazilian Portuguese, in "Novidades" (`src/data/changelog.js`). This file is written by hand in English when a release is cut (README, "Cut a release").

## v0.3.0 (2026-12-08)

### Added

- Every career level unlocks something: seven new units from level 4 to 10, some of which also need finished shifts at a unit type.
- Daily shift: one shift a day, the same for everyone with that unit open, with a single attempt, a streak of days and a result to share.
- Daily and weekly goals on the menu, which pay XP when met.
- Case logbook: every case played, with its best stars, its teaching, its references and a "Tentar de novo".
- Difficulty follows the career title: supervised up to Interno(a), resident from R1 to R5 and attending from there on, with the preceptor stopping harmful plans early in the career.
- Past Professor(a), every 8,000 XP earns a new "Distinção".
- Each patient gets a name drawn for the shift, matching the case's sex and age.
- An optional 1 to 5 star rating of each case on the feedback screen.
- A "Sugestões" screen with requested and planned features, and a button to suggest one.
- Waiting in the room for a quick test counts toward the consultation time; for a lab test, the game first suggests sending the patient out to wait.
- A patient who arrives during a wait in the room stops the wait and lets you choose between seeing them and keeping on waiting.

### Fixed

- "Aguardar próximo" shows whenever the room is free and there is something to wait for, even when the only patient is paused waiting for tests.
- A patient back from tests loses patience while waiting to be called again.

### Cases

- 12 new cases, not yet reviewed by a physician, for 35 in all. Internal medicine: suspected pulmonary tuberculosis, acute low back pain, COPD exacerbation and upper GI bleeding.
- Pediatrics: pneumonia treated at home, impetigo, croup and intussusception.
- Pediatric ICU: dengue shock, pertussis in a young infant, severe TBI with raised intracranial pressure and acute chest syndrome in sickle cell disease.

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
