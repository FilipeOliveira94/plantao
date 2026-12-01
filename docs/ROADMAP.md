# Roadmap and issue backlog

Backlog built on 2026-11-26 from Filipe's first playtest of v0.1 plus a read of the code. Each row is also a GitHub issue, linked from its ID. P0-02 points the "Suggested roadmap" list in `AGENTS.md` here.

Ratings follow `~/.agents/claude/workflow.md`: each cell is `expected/seen`. Size counts hand-written lines and what the change adds: an issue that adds a screen, a CI workflow, endpoints or a save migration is at least Md. Risk is the cost of a mistake: in this project any change to medical content in `src/data` is Hi, and so is anything that deploys or stores player data on a server. The dev re-rates each issue in its plan and may raise a rating, never lower it.

The rows change twice per phase: the first issue of a phase writes the expected half for the phase's unrated issues, and the phase's last open issue fills the seen halves from the change ledger (`change-ledger roadmap --write`) and sets the Status. Other issue PRs leave the rows alone.

A row that adds or changes a time rule says how the player sees that time: clock times and bars on the fictitious shift clock, never scaled minutes (P1-06). When an issue that changes the time model merges, recheck the open rows that show time.

## What the playtest found, checked against the code

| Playtest note | What the code shows |
| --- | --- |
| The correct answer is always first or longest | True. In all 23 cases the correct management is option 1 and also the longest option. The correct diagnosis is option 1 in 20 of 23 and the longest in 20 of 23. Options render in file order (`src/main.js:366`), with no shuffle. |
| The time constraint does nothing | Mostly true. The shift has no end time. Waiting only costs points when a patient waits more than their Manchester target plus 15 minutes, capped at -40 (`src/game/encounter.js:107`). With 3 or 4 patients per shift this rarely triggers. Only 8 of 23 cases have a critical window. Of 6 random events, only the lab delay changes anything. |
| Time per patient is unclear | The chart shows "N min no atendimento" and each action shows its cost, but nothing shows a target, what the queue lost meanwhile, or the time breakdown afterwards. |
| You can pick everything, then decide | True. Asking every question and doing every physical exam costs 2 minutes each and loses only a 15-point bonus (`encounter.js:116`). Only unnecessary tests are penalized (-10 each). |
| Is player data stored? | Only in the browser's `localStorage` (`plantao.save.v1`): XP, shift count, best stars per case, badges, states visited, mute. It is lost when the browser data is cleared and does not follow the player to another device. A shift in progress is not saved, so a refresh loses it. There is no schema version or migration. |
| Unlocks are unclear | Levels 2 and 3 unlock units; levels 4 to 8 unlock nothing. A locked card says only "unlocks at level N". Level titles are duplicated in `src/main.js:82` and `src/game/progress.js`. |
| Tests are hard to find | Three groups only (bedside, lab, imaging), with up to 14 lab tests in one flat list. |
| The left side is empty | The scene takes half the screen but is only decoration: nothing in it is clickable, and the single speech bubble sits at the bottom of the canvas. |
| Nothing brings the player back tomorrow | Raised by Filipe after planning P3-02. Levels only add up: once a unit is open there is no reason to return on a given day, and level 8 (9,000 XP) is the end. Of the planned work, only the daily shift (P3-04) and its streak work on a daily rhythm. P3-09 to P3-11 add daily goals, review of missed cases and progress past the top level. |

Other things found while reading: `AGENTS.md` said 14 cases, but there are 23 (8 internal medicine, 8 pediatrics, 7 PICU). Fixed in #7.

## Decisions (Filipe, 2026-11-26)

| Decision | Outcome | Applies to |
| --- | --- | --- |
| Backend | Yes, on Cloudflare Pages (Pages Functions and a Cloudflare data store). The game itself stays plain static files. | P5 |
| Art for places | Illustrated backdrops in the game's flat style in the scene; stock photos at most on menu cards, with the license recorded in `CREDITS.md`. | P4 |
| Time model | The shift has a fixed length and the queue builds up. A shift must stay short in real time: about 10 to 15 minutes of play, never hours. | P1-04 to P1-06 |
| Where issues live | This file and GitHub issues, one per row. | all |
| Cases per specialty | Twenty, not ten. | P6-01 |
| Endless random cases | A long-term issue, not scheduled: a major change for an established product. | P7-05 |
| Career stats | After the MVP: not needed in v0.x. | P3-13 |
| MVP hosting | GitHub Pages for the static MVP, before the P3 work; a legal review comes first. Cloudflare Pages stays for when the backend arrives. | P0-03, P0-04, P5-02 |
| Release scopes | P0-04 is a private release: link shared with friends, not advertised, `noindex`. A public release waits for P0-07 and the lawyer items in `docs/LEGAL-REVIEW.md`. | P0-04, P0-07, P4-06 |

## User feedback, 2026-11-26

Each note was checked against the open issues. Where an issue already covered it, that issue was widened instead of adding a new one.

| Feedback | Where it goes |
| --- | --- |
| New patients show up as a popup | New: P2-12. Builds on the arrivals of P1-04. |
| Continuity of care instead of one plan with everything at once | New: P7-01 (care in stages). P1-08 becomes its first stage boundary. |
| Intercurrences in the ICU and the ER | New: P7-03. P1-07 stays for worsening while waiting, P1-09 for non-clinical events. |
| Cases that get worse, cardiac arrest | New: P7-04. |
| Wrong choices play out, up to death | New: P7-02. P3-06 stays the text rationale. |
| Transfer as an outcome, in every case so it is not obvious, scored as critical | Widened P6-05 (every case gets a disposition step; a wrong one caps the score) and P6-01 (internal medicine cases whose answer is transfer). |
| Fictional unit names, real city | New: P4-06. P4-02 shows the city, not a neighborhood. |
| Longer level ladder, Acadêmico to Professor | New: P3-12. P3-03 and P3-11 move to the new ladder. |
| Endless random cases | New: P7-05, long-term. |
| Distractors: 1 or 2 clearly wrong, 2 plausible, 1 right | New: P1-10, on top of P1-03's length and detail work. |
| Difficulty follows the level title; an intern does not run the ICU alone | Widened P3-07: difficulty comes from the title, not a separate mode. |
| The career screen should show stats: average time per shift, success rate, progress, usage and completion | New: P3-13, after the MVP. |
| The leaderboard belongs on the career screen | Widened P5-05: the ranking shows on the career screen. |

## Feature requests, 2026-11-27

| Request | Where it goes |
| --- | --- |
| Endless mode, one patient at a time, no unit, until a wrong diagnosis; timed and untimed; ranking of the best streaks | New: P3-15. Existing cases for now; generated cases (P7-05) feed it later. Online ranking stays in P5-05. |
| Quick mode: a short text with the symptoms and five diagnosis options | New: P3-16. Short versions of the existing cases for now; generated cases (P7-05) later. |
| Unrelated complaints that mislead the diagnosis | New: P6-08. |
| Optional 1 to 5 star rating of a case on the report screen | New: P3-17 (local only). Widened P5-03: sending ratings to the server. |
| Review of Brazilian law and regulations before the MVP goes live | New: P0-03. |
| Hosting on GitHub Pages, soon, before P3 | New: P0-04, after P0-03. |
| AI-driven live consultation | New: P7-06, an idea, long-term and not scheduled. |
| Requested features page | New: P3-18. New: P5-06, a site form so players need no GitHub account, once the backend is live. |

## Feature requests, 2026-11-28

| Request | Where it goes |
| --- | --- |
| A comment on every option saying why it is right or wrong | New: P3-19, after P1-10. Wider than P3-06, which covers only the wrong option the player chose. |
| Tag the correct option with a kind too, for one standard | P1-10 tags `correct` and `acceptable` alongside the fields, checked for agreement. P0-05 drops the fields: the kind is the only record. |
| A lay mode for non-physicians who like games and problem solving | New: P7-07, an idea, blocked until its legal scope is cleared (`docs/LEGAL-REVIEW.md`). |

## User feedback, 2026-11-29

Feedback from a playtest of the published v0.1, on desktop and phone. Notes were combined into issues by the screen or rule they touch; each was checked against the code.

| Feedback | Where it goes |
| --- | --- |
| Dev and prod deploys, so production does not change until the next release | New: P0-08. `pages.yml` deploys every push to `main` today. P5-02 keeps per-PR previews on Cloudflare. |
| No way to skip time while tests run and nobody can be called | New: P1-14. `waitButtonShown` hides the fast-forward in some of these states. |
| A patient waiting after their tests are done never gets impatient or leaves | New: P1-14. `checkWaiting` only looks at patients never seen. |
| Quick tests take a long time; the screen says the result comes during the consultation, but it runs well over | New: P1-14. Point-of-care tests keep the patient in the room for their full duration. |
| Scores too positive: 2/5 wrong diagnoses and 4/5 wrong management still gave +609 XP | New: P1-15. A case with both wrong still earns key-item points, and the closing bonus starts at 50. |
| Satisfaction stays at 100/100 despite errors; say that it is about waiting | New: P1-15. |
| Shift-wide badges such as "no harmful management" unlock with patients left unseen | New: P1-15. |
| "(Choosing Wisely)" in the pt-BR tutorial | New: P2-13. Also in the how-to-play text and a badge name. |
| The tutorial says "Diagnóstico e conduta" but the tab is "Decisão", and it skips the Exames tab | New: P2-13. |
| "Pular tutorial" looks like a next-step button | New: P2-13. |
| The "Diagnóstico e conduta" button should disappear on the Decisão tab | New: P2-14. |
| The screen scrolls back up when choosing tests | New: P2-14. The tab re-render sets `scrollTop = 0`. |
| Expand all and collapse all in the Exames tab, kept across sessions | New: P2-14. |
| The consultation clock should be bigger and central | New: P2-15. |
| The left side of the screen sits slightly high | New: P2-15. |
| Fast-forward should show the time that passed | New: P2-15. |
| Pause does not stop the music | New: P2-15. |
| A mother shows as a man | New: P2-16. Character looks have no field that sets the figure. |
| Instant rewards on right answers | New: P2-17, with suggestions for Filipe to pick from. |
| Phone: a unit tap should bring up the start button; the question asked is hidden with the tab expanded; no way to see an action's cost before tapping; the decision button could be hidden; the doctor's balloon moves around; achievements and how-to-play have no way back | New: P2-18. |
| More color, more life, less flat 2D, a new design system; on phones the UI is cluttered and not intuitive | New: P2-19, phone first. P2-09 was the first pass. |
| Past shifts history | New: P3-20. P3-13's stats read from it. |
| A quick test should take consultation time without always pushing past the target; a long test should send the patient out instead of running the consultation clock | P1-14's third item, with Filipe's rule (comment on the issue). |
| A trailer with CPR | New: P4-07, an in-game intro. |
| The answer to a question shows on the left, while players look at the right | New: P2-21. |
| Cases by unit, with little or no overlap | P6-01, through new cases only. Today UBS and UPA share 10 of UBS's 11 cases. |
| The scroll to the start button after a unit pick should happen on desktop too | New: P2-22, after P2-18. |

## User feedback, 2026-11-30

Playtest on an iPhone, and Filipe's release planning. Each item was checked against the code.

| Feedback | What it became |
| --- | --- |
| No sound on iPhone | New: P2-23. `src/audio/sfx.js` resumes audio outside the tap, and the silent switch mutes Web Audio. |
| Text shows blue on iPhone | New: P2-24. `button` has no `color` in `styles.css`, so iOS paints it blue; the page has no format-detection meta. |
| "Expandir ficha" invites a drag but only takes a tap | New: P2-25. |
| Randomized cases built from the same cases, before v1.0 | New: P6-09. AI-generated cases (P7-05) move after v1.0. |
| Age rating, lawyer and physician checks in v1.0 | P0-07 moves to v1.0.0; new: P0-11 (lawyer) and P6-10 (physician review). |
| The first UBS shift had 4 patients, though the Splins help promised at least 3 of 5 | New: P2-26 (5 patients in every unit, Splins always 60%) and P3-21 (more cases: the UBS internal-medicine pool has 4 new cases plus a follow-up that waits for a completed case). |
| The Splins text ("3/5 do número de pacientes, no mínimo 3") | P2-26: "sempre 60% do total de pacientes; no plantão padrão de 5 pacientes, são 3". |
| A lost Splin is hard to spot on the report | P2-26: a rounded border on the report's Splin note, red for a loss and green for a gain. |

## Releases

Each planned release is a GitHub [milestone](https://github.com/FilipeOliveira94/plantao/milestones) named `vX.Y.Z` (P0-09). The milestone decides what a release holds; this table mirrors it, and when the two disagree the milestone wins. When the last issue of a milestone closes, `.github/workflows/release-ready.yml` opens a "Release vX.Y.Z ready" issue and Filipe tags the release (README, "Release schedule"). There are no due dates: a release is ready when its issues are done. The order of this table replaces the "Suggested order" list at the end of this file.

| Release | Theme | Issues |
| --- | --- | --- |
| [v0.2.0](https://github.com/FilipeOliveira94/plantao/milestone/1) | 2026-11-29 playtest fixes | P0-08, P1-15, P2-13, P2-14, P2-15, P2-16, P3-12, P3-14 |
| [v0.2.1](https://github.com/FilipeOliveira94/plantao/milestone/2) | Phone, rewards, lives and small fixes | P0-10, P2-17, P2-18, P2-20, P2-21, P2-22, P2-23, P2-24, P2-25, P2-26, P3-20, P4-07 |
| [v0.3.0](https://github.com/FilipeOliveira94/plantao/milestone/3) | Keep the player | P0-12, P1-14, P3-03, P3-04, P3-05, P3-07, P3-09, P3-10, P3-11, P3-17, P3-18, P3-21 |
| [v0.4.0](https://github.com/FilipeOliveira94/plantao/milestone/4) | New look and place | P2-19, P4-02, P4-03, P4-04 |
| [v0.5.0](https://github.com/FilipeOliveira94/plantao/milestone/5) | Varied cases | P3-16, P6-01, P6-09 |
| [v0.6.0](https://github.com/FilipeOliveira94/plantao/milestone/6) | Fair feedback and content | P1-16, P3-06, P3-19, P6-08 |
| [v0.7.0](https://github.com/FilipeOliveira94/plantao/milestone/7) | Clinical course | P6-02, P6-03, P6-04, P6-05, P7-01, P7-02 |
| [v0.8.0](https://github.com/FilipeOliveira94/plantao/milestone/8) | Online | P3-13, P5-01, P5-02, P5-03, P5-04, P5-05, P5-06 |
| [v1.0.0](https://github.com/FilipeOliveira94/plantao/milestone/9) | First final release | P0-07, P0-11, P6-10 |
| [v1.1.0](https://github.com/FilipeOliveira94/plantao/milestone/10) | Endless cases | P3-15, P7-05 |
| [v1.2.0](https://github.com/FilipeOliveira94/plantao/milestone/11) | Emergencies and specialties | P6-06, P6-07, P7-03, P7-04 |
| [Later](https://github.com/FilipeOliveira94/plantao/milestone/12) | Not scheduled | P7-06, P7-07 |

- Filipe's rule (2026-11-30): every issue comes before v1.0.0 except endless mode, AI-generated cases, new specialties, cardiac arrest, intercurrences, per-case times, the AI live consultation and lay mode. Before v1.0, P6-09 varies the existing cases instead of generating new ones.
- v1.0.0 holds the release checks: the age rating (P0-07), the lawyer's view on the ⚖ items of `docs/LEGAL-REVIEW.md` (P0-11), and the physician review of every case (P6-10).
- "Later" is not a version, so the release check ignores it.
- A new issue joins a milestone only when Filipe picks one.

## P0: Foundations

| ID | Issue | Scope | Expected/Seen Risk | Expected/Seen Size | Depends on |
| --- | --- | --- | --- | --- | --- |
| [P0-01](https://github.com/FilipeOliveira94/plantao/issues/8) | CI on every PR | GitHub Actions runs `npm run validate` and `npm run test:e2e`. | Med/Med | Md/Md | none |
| [P0-02](https://github.com/FilipeOliveira94/plantao/issues/9) | Sync `AGENTS.md` with reality | Fix the case count, point the roadmap section to this file. | Lo/Lo | Sm/Sm | none |
| [P0-03](https://github.com/FilipeOliveira94/plantao/issues/105) | Brazilian law and regulations review | Before the game is public: CFM resolutions (publicity, telemedicine, educational content vs. medical advice), ECA for pediatric cases, drug names, copyright of quoted references, the Manchester Triage System name and license, SUS and Ministry names, LGPD and Marco Civil for player data. Writes `docs/LEGAL-REVIEW.md` with source, applies or not, and action; each action gets an issue; lawyer-only items are marked. Drafts a disclaimer if needed. No code. Result: [`docs/LEGAL-REVIEW.md`](LEGAL-REVIEW.md). | Hi/Hi | Md/Md | none |
| [P0-04](https://github.com/FilipeOliveira94/plantao/issues/106) | Host the MVP on GitHub Pages | The static game served at `filipeoliveira94.github.io/plantao/`, deployed only from `main`, working under the sub-path, as a private release (`docs/LEGAL-REVIEW.md`, "Release scopes"): the approved disclaimer and privacy note, a contact channel, `<meta name="robots" content="noindex">`, and "classificação de risco" instead of "(Manchester)" in player text. The link is shared with friends, not advertised; the README gets it only at public release. Cloudflare Pages (P5-02) replaces it when the backend arrives. | Hi/Hi | Md/Md | P0-03, P4-06 |
| [P0-05](https://github.com/FilipeOliveira94/plantao/issues/126) | Option kind as the only record of the answer | Drop the `correct` and `acceptable` fields from the option lists and have scoring, the hypothesis step, the feedback screens, E2E and the unit tests read each option's `kind` (P1-10). The answers do not change; a script checks every case before and after. An engine PR, apart from content PRs. | Hi/Med | Md/Md | P1-10 |
| [P0-06](https://github.com/FilipeOliveira94/plantao/issues/122) | Content rules from the legal review | `docs/MEDICAL-CONTENT.md` gets the rules from `docs/LEGAL-REVIEW.md`: fictional people with no identifying detail, minors included; generic (DCB) drug names, no brands; references cited, never copied (no tables, figures or flowcharts); no Manchester flowcharts; no official logos. A sweep of the current cases; an optional validator check for brand names. | Hi/Hi | Sm/Sm | P0-03, P1-10 |
| [P0-07](https://github.com/FilipeOliveira94/plantao/issues/123) | Age rating for the web build | Find which self-classification route (Portaria MJSP 502/2021 art. 45) applies to a free web game outside app stores, and what Portaria 1.048/2025 changes; if a rating is due, show it. Needs a lawyer or the Ministry's answer. Each issuer's official site (MJSP, ANPD, INPI, BVS/MS…) counts as a primary source. Merges before any public release or advertising; not needed for the private release (P0-04). | Hi/- | Sm/- | P0-03 |
| [P0-08](https://github.com/FilipeOliveira94/plantao/issues/139) | Separate dev and production deploys | Production on GitHub Pages serves the latest release only, built from a version tag that only Filipe pushes; a merge to `main` updates a dev build at its own URL (sub-path or second target, settled in the plan) with a "dev" badge and the commit, and saves that do not collide. README documents cutting a release and rolling back. P5-02 replaces it on Cloudflare. | Hi/Hi | Md/Md | none |
| [P0-09](https://github.com/FilipeOliveira94/plantao/issues/168) | Release schedules | Each planned release is a `vX.Y.Z` milestone, mirrored in "Releases" above. When a milestone's last issue closes, a workflow opens a "Release vX.Y.Z ready" issue with its issues and the tag commands; Filipe still pushes the tag. No due dates. | Med/- | Md/- | P0-08 |
| [P0-10](https://github.com/FilipeOliveira94/plantao/issues/174) | Changelog and visible version | The game shows its version (home screen, "Sobre o jogo", the dev badge names the release it builds on), stamped by the build from the tag. One changelog in `src/data/changelog.js` feeds a "Novidades" screen and a generated `CHANGELOG.md`; the home screen marks "Novidades" as new once after an update. The release-ready notice carries a draft entry; a test keeps the changelog ahead of `package.json`. | Med/- | Md/- | P0-08, P0-09 |
| [P0-11](https://github.com/FilipeOliveira94/plantao/issues/180) | Lawyer review before v1.0 | A lawyer's view, recorded in `docs/LEGAL-REVIEW.md`, on each ⚖ item of "Release scopes": the legal representative (Decreto 8.771 art. 16-A), "acesso provável" by minors (ECA Digital, Lei 14.852/2024) and the CFM rules once reviewers are named. Each change it asks for becomes an issue in v1.0.0. | Hi/- | Sm/- | P0-03 |
| [P0-12](https://github.com/FilipeOliveira94/plantao/issues/197) | A release tag on the deployed commit goes live | Pages skips a tag's deploy when the tag points at the commit `main` already deployed (found in v0.2.1): make the release reach production, and have the smoke check fail when the live version is not the tag. | Hi/- | Sm/- | P0-08, P0-10 |
| [P0-13](https://github.com/FilipeOliveira94/plantao/issues/200) | CI skips heavy jobs on docs-only PRs | A `changes` job in `ci.yml` lists the PR's files; on a docs-only PR `validate and e2e` reports skipped and the PR can merge. Code, workflow, lockfile and config PRs and pushes to `main` run everything; `.md` files that tests read run everything too. `changes` becomes a required check. | Med/- | Sm/- | - |

## P1: A fair core loop with consequences

| ID | Issue | Scope | Expected/Seen Risk | Expected/Seen Size | Depends on |
| --- | --- | --- | --- | --- | --- |
| [P1-01](https://github.com/FilipeOliveira94/plantao/issues/10) | Shuffle answer options | Diagnosis and management options render in a random order, seeded per encounter so a re-render keeps the order. The E2E test picks by id, not by position. | Lo/Lo | Sm/Sm | none |
| [P1-02](https://github.com/FilipeOliveira94/plantao/issues/47) | Validator rule for option balance | `validate-cases` reports cases where the correct option is the longest by a set margin, or where distractors are much shorter. Starts as a warning; becomes an error after P1-03. | Lo/Lo | Sm/Sm | none |
| [P1-03](https://github.com/FilipeOliveira94/plantao/issues/11) | Rebalance distractors in the 23 cases | Rewrite wrong options to match the correct one in length and detail (a wrong plan is as specific as the right one). One PR per specialty. Cases stay "pending" in `REVIEW-STATUS.md`. | Hi/Hi | Md/Md | P1-02 |
| [P1-04](https://github.com/FilipeOliveira94/plantao/issues/12) | The shift has an end | A fixed shift length with arrivals spread across it, so the queue builds. Patients not seen by the end count against the shift. A whole shift takes about 10 to 15 minutes of real play. The plan settles the game-clock length and what happens when the case pool is smaller than the shift. | Med/Med | Md/Md | none |
| [P1-05](https://github.com/FilipeOliveira94/plantao/issues/13) | Consultation time budget | Each patient gets a target consultation time from their triage priority, or from the case when it sets one (P6-07). Going over costs points. Replaces the 15-point "efficient reasoning" bonus with a penalty that grows with unfocused questions and exams. Ordering a test costs a few consultation minutes, not its duration. | Med/Med | Md/Md | P1-04 |
| [P1-06](https://github.com/FilipeOliveira94/plantao/issues/14) | Waiting has non-clinical consequences | Patients past their target get impatient: complaints, low-priority patients leaving without being seen, a shift satisfaction score. No vital sign changes here. | Med/Med | Md/Sm | P1-04 |
| [P1-07](https://github.com/FilipeOliveira94/plantao/issues/15) | Patients deteriorate while waiting | Vital signs and triage priority change with waiting time (for example dengue with warning signs left without fluids), with mandatory reassessment. Each deterioration path is medical content with references. | Hi/Hi | Lg/Lg | P1-06 |
| [P1-08](https://github.com/FilipeOliveira94/plantao/issues/16) | Commit to a hypothesis before lab and imaging | Before the first non-bedside test, the player records a working diagnosis; feedback compares it with the final one. When tests are ordered, the screen says when the patient comes back (clock time and a countdown on the queue card) and offers the next patient, so the player moves on while results are pending. Finishing asks for confirmation and is final. | Med/Med | Md/Md | none |
| [P1-09](https://github.com/FilipeOliveira94/plantao/issues/17) | Random events that change the shift | Give operational effects to the cosmetic events (no beds delays a transfer, system down slows each action, a complaint lowers satisfaction) and show the effect on screen. No event changes clinical options. | Med/Med | Sm/Md | P1-04 |
| [P1-10](https://github.com/FilipeOliveira94/plantao/issues/72) | Plausible and clearly wrong distractors | Each question gets one correct option, two plausible distractors and one or two clearly wrong ones. `docs/MEDICAL-CONTENT.md` defines both kinds, each distractor is tagged in the case data, and `validate-cases` checks the mix. Applied to every case, one PR per specialty. | Hi/Hi | Md/Md | P1-03 |
| [P1-11](https://github.com/FilipeOliveira94/plantao/issues/94) | Real-time shift clock | The shift clock also ticks in real time during play, so thinking costs time as well as actions. Real time counts against the consultation budget and the patience of waiting patients. Pauses in the menu, on feedback and on a pause button; "Aguardar próximo" fast-forwards. A simulated moderate player sees every patient within 15 real minutes; a slow one runs out of shift. The E2E test controls the clock. The P2-03 feedback breakdown gains a "thinking" share: consultation time not spent on actions. | Med/Med | Md/Md | P1-06 |
| [P1-12](https://github.com/FilipeOliveira94/plantao/issues/95) | Time-critical windows in clock time | Retune each case's `timeCritical` window as clock time that includes thinking, reachable with moderate effort. Real clinical times stay in the case and feedback text as teaching content; update `docs/MEDICAL-CONTENT.md`. Cases stay "pending" in `REVIEW-STATUS.md`. | Hi/Hi | Sm/Sm | P1-11 |
| [P1-13](https://github.com/FilipeOliveira94/plantao/issues/96) | Waiting penalty in scaled minutes | The case score's waiting penalty compares the first-contact wait, in internal minutes and net of P1-09's `excusedWait`, with P1-06's `impatienceAt` instead of the shown Manchester target. A moderate player who sees patients in priority order is not penalized; a patient left well past target is. Unit tests cover each priority at, just past and well past the scaled target. | Med/Med | Sm/Sm | P1-06 |
| [P1-14](https://github.com/FilipeOliveira94/plantao/issues/140) | Waiting and test-time rule gaps | A fast-forward is always offered when the room is free and nothing can be done; patients whose results are ready lose patience and can leave, with their own threshold; quick (point-of-care) tests no longer eat most of a consultation target. Filipe's rule (2026-11-29): a quick test counts on the consultation, with game times short enough that one test doesn't push a typical consultation past its target; a long test suggests sending the patient out, and a wait in the room for it counts as if they had gone (shift time passes, consultation time doesn't). | Med/- | Md/- | P1-06, P1-11 |
| [P1-15](https://github.com/FilipeOliveira94/plantao/issues/141) | Scores and achievements that reflect mistakes | A case with wrong diagnosis and management earns little (the plan brings a table of example cases and their XP for approval); the closing bonus follows the shift's results; satisfaction is renamed and explained as being about waiting; shift-wide badges unlock only with no unseen patients. Saves keep their XP. | Med/- | Md/- | none |
| [P1-16](https://github.com/FilipeOliveira94/plantao/issues/165) | Patient death from bad management or long waits | A patient can die when the management is badly wrong or the wait too long, mostly in PICU and other critical cases. The plan defines, per case and with references, which choices or waits can kill; a death costs Splins (P2-20) and is shown with care. | Hi/- | Lg/- | P2-20, P1-07 |

## P2: A clear shift screen

| ID | Issue | Scope | Expected/Seen Risk | Expected/Seen Size | Depends on |
| --- | --- | --- | --- | --- | --- |
| [P2-01](https://github.com/FilipeOliveira94/plantao/issues/18) | Always show the next step | One highlighted primary action per state: call the patient, read triage, results ready, decide. Empty states say what to do. Result toasts are clickable. | Lo/Lo | Md/Md | none |
| [P2-02](https://github.com/FilipeOliveira94/plantao/issues/19) | Time on screen | Per-patient timer against its budget, queue cards with a wait bar against the Manchester target, and a visible "+2 min" on the clock after each action, with who in the queue was affected. Time is shown as bars and clock times, not minutes (the 12-hour clock is fictitious): a patience bar from `enc.impatient` and the margins in `shift.js`, a consultation budget bar, and exam progress. The consultation bar ("Tempo de consulta") drains as time passes, previews the cut when the player hovers an action, and takes that cut when they pick it. | Lo/Lo | Md/Md | P1-05 |
| [P2-03](https://github.com/FilipeOliveira94/plantao/issues/20) | Time breakdown in feedback | The feedback screen shows where the consultation time went (history, physical exam, tests, as shares of the target), the room and waiting-room timeline in clock times, and what the queue paid for it: who went past target, got impatient, complained or left, and who is about to. | Lo/Lo | Sm/Sm | none |
| [P2-04](https://github.com/FilipeOliveira94/plantao/issues/21) | Guided first shift | A short tutorial on the first shift: one easy case with step-by-step prompts, skippable, replayable from the menu. | Lo/Lo | Md/Md | P2-01 |
| [P2-05](https://github.com/FilipeOliveira94/plantao/issues/22) | Test menu by category | Group tests the way a request form does (hematology, biochemistry, blood gas, cultures, urine, cardiology, rapid tests, X-ray, ultrasound, CT, procedures), with collapsible groups and a search box. | Lo/Lo | Sm/Sm | none |
| [P2-06](https://github.com/FilipeOliveira94/plantao/issues/23) | Tabs with color, icon and state | Each chart tab gets its own color and icon, and shows state: not opened, has new results, done. | Lo/Lo | Sm/Sm | none |
| [P2-07](https://github.com/FilipeOliveira94/plantao/issues/24) | Dialogue on the stage | Speech balloons move to the scene, anchored to who is speaking (doctor, patient, companion), with the recent exchange visible. The history tab keeps only the question list. | Lo/Lo | Md/Md | none |
| [P2-08](https://github.com/FilipeOliveira94/plantao/issues/25) | The scene is part of the game | Clickable hotspots: the door calls the next patient, the patient opens the physical exam (by body region), the computer opens tests. The waiting room shows the queued patients as characters with their triage color. | Lo/Lo | Lg/Md | P2-07 |
| [P2-09](https://github.com/FilipeOliveira94/plantao/issues/26) | Visual refresh | Design tokens, type scale, clearer hierarchy in the chart, per-unit theming beyond the current palette. Menus keep their structure. | Lo/Lo | Md/Md | P2-06 |
| [P2-10](https://github.com/FilipeOliveira94/plantao/issues/27) | Phone and tablet layout | The shift screen works at phone width: stage on top, chart as a sheet, large touch targets. | Lo/Lo | Md/Md | P2-07 |
| [P2-11](https://github.com/FilipeOliveira94/plantao/issues/28) | Accessibility | Full keyboard navigation, contrast check, reduced-motion mode, screen-reader labels on the chart. | Lo/Lo | Md/Md | P2-09 |
| [P2-12](https://github.com/FilipeOliveira94/plantao/issues/73) | New patients arrive as a popup | An arrival shows a popup with triage color, name, age and complaint, with "Atender agora" and "Depois". The plan decides whether a red arrival interrupts the current consultation. | Lo/Lo | Sm/Sm | P1-04 |
| [P2-13](https://github.com/FilipeOliveira94/plantao/issues/142) | Tutorial text and skip button fixes | No "Choosing Wisely" in pt-BR text (tutorial, how-to-play, badge name); the decision prompt names the "Decisão" tab; a new step points to the Exames tab; "Pular tutorial" reads as a secondary action. | Lo/- | Sm/- | P2-04 |
| [P2-14](https://github.com/FilipeOliveira94/plantao/issues/143) | Chart tab fixes | The "Diagnóstico e conduta" button hides on the Decisão tab; ordering a test keeps the scroll position; "Expandir tudo / Recolher tudo" in the Exames tab, kept in the save's settings. | Lo/- | Sm/- | P2-05 |
| [P2-15](https://github.com/FilipeOliveira94/plantao/issues/144) | Clock front and center, pause stops music | A bigger, central consultation clock; the left column vertically aligned; "Aguardar próximo" shows how far the clock went; pause also pauses the music. | Lo/- | Sm/- | P2-02, P1-11 |
| [P2-16](https://github.com/FilipeOliveira94/plantao/issues/145) | Companions drawn as who they are | A figure field in character looks, drawn in the room, waiting room and queue; set for every patient and companion; checked by `validate-cases`. Looks only, not medical content. | Lo/- | Sm/- | none |
| [P2-17](https://github.com/FilipeOliveira94/plantao/issues/146) | Instant reward on a right answer | A reveal on finishing a right case (stars, count-up, sounds), a streak in the shift, level-up and badge moments. The plan picks from the issue's suggestions with Filipe. Nothing rewards before the finish. | Lo/- | Md/- | none |
| [P2-18](https://github.com/FilipeOliveira94/plantao/issues/147) | Phone playtest fixes | A unit tap brings up the start button; the latest question stays in view; action costs visible on touch; the decision button hidden or compact; speech balloons anchored; back buttons on achievements and how-to-play. E2E at a phone viewport. | Lo/- | Md/- | P2-10 |
| [P2-19](https://github.com/FilipeOliveira94/plantao/issues/148) | Design system v2, phone first | A written design system (more color, depth instead of flat 2D, type, components, motion), approved before code, applied from the phone layout up to cut clutter: tokens and components, then each screen. The plan says whether to split. | Lo/- | Lg/- | P2-09, P2-10, P2-11, P2-18 |
| [P2-20](https://github.com/FilipeOliveira94/plantao/issues/164) | Splins, lives per shift and the coordinator's walk-out | A shift starts with max(3, round(patients × 3/5)) Splins on the top bar: −1 for a wrong case or a patient who leaves unseen (not when an event caused it), +1 back for a right case. At 0 the coordinator Claudio takes over: no closing bonus or shift-wide badges, case XP kept. The tutorial explains them without spending any. | Med/- | Md/- | P2-17 |
| [P2-21](https://github.com/FilipeOliveira94/plantao/issues/169) | The latest answer where the player is looking | The latest question and its answer show in the chart next to the question list, on every layout, not only in the stage balloons on the left. Reuses P2-18's element on phones. | Lo/- | Sm/- | none |
| [P2-22](https://github.com/FilipeOliveira94/plantao/issues/170) | Scroll to the start button on desktop too | After a unit pick, the start button scrolls into view on every layout when it is below the fold, as P2-18 does on phones. | Lo/- | Sm/- | P2-18 |
| [P2-23](https://github.com/FilipeOliveira94/plantao/issues/176) | No sound on iPhone | Effects and music play on iPhone after the first tap: the audio context is created and resumed inside the gesture, and the silent switch is handled where Safari allows it. | Lo/- | Sm/- | none |
| [P2-24](https://github.com/FilipeOliveira94/plantao/issues/177) | Blue text on iPhone | `button` inherits its color and the page turns off format detection, so iOS keeps the design colors. | Lo/- | Sm/- | none |
| [P2-25](https://github.com/FilipeOliveira94/plantao/issues/178) | "Expandir ficha" reads as a tap, and a swipe works too | The sheet handle looks like a button to tap, and a swipe up or down on it also expands or collapses the sheet. | Lo/- | Sm/- | none |
| [P2-26](https://github.com/FilipeOliveira94/plantao/issues/191) | Five patients per shift, Splins at 60%, and a clearer Splin on the report | Every unit plays 5 patients (the PICU's 4 is gone). Splins are always 60% of the shift's patients, rounded, at least 1 (no minimum of 3); the help reads "sempre 60% do total de pacientes; no plantão padrão de 5 pacientes, são 3". The report's Splin note gets a rounded border, and a loss looks different from a gain. No new cases (P3-21). | Lo/- | Sm/- | none |

## P3: Progress and reasons to come back

| ID | Issue | Scope | Expected/Seen Risk | Expected/Seen Size | Depends on |
| --- | --- | --- | --- | --- | --- |
| [P3-01](https://github.com/FilipeOliveira94/plantao/issues/29) | Safer local save | Schema version with migration, export and import of the save as a file or code (validated as untrusted input). A notice in the menu says progress is stored in this browser only. Resume of a shift in progress moved to P3-14. | Med/Med | Md/Md | none |
| [P3-02](https://github.com/FilipeOliveira94/plantao/issues/30) | Career screen | A level track showing what each level unlocks and the XP still needed. Locked unit cards show progress and the requirement. One source for level titles. | Lo/Lo | Md/Sm | none |
| [P3-03](https://github.com/FilipeOliveira94/plantao/issues/31) | Unlocks for every level | Every level of the P3-12 ladder unlocks something (units, daily shift, hard mode, new specialties). Some unlocks ask for a goal, not only XP (for example "finish 3 shifts at the UPA"). | Lo/- | Md/- | P3-02, P3-12 |
| [P3-04](https://github.com/FilipeOliveira94/plantao/issues/32) | Daily shift | One shift per day from a date seed, the same cases for every player, one scored attempt, a streak counter and a shareable text result. Works without a backend. | Med/- | Md/- | P1-01 |
| [P3-05](https://github.com/FilipeOliveira94/plantao/issues/33) | Logbook | A list of cases seen with best result, teaching text and references to read again, and "retry" for the ones missed. | Lo/- | Md/- | none |
| [P3-06](https://github.com/FilipeOliveira94/plantao/issues/34) | Why each wrong option is wrong | Each distractor carries a one-line rationale with a reference, shown in feedback for the option the player chose. | Hi/- | Md/- | P1-03 |
| [P3-07](https://github.com/FilipeOliveira94/plantao/issues/35) | Difficulty follows the career level | Difficulty comes from the P3-12 title, not a separate mode. Acadêmico(a) and Interno(a) work supervised: hints, wider budgets, a preceptor who signs off the plan. Residents get fewer hints; Assistente and above none, with tighter budgets. PICU and arrest cases open with the title for them; before that, only supervised. | Med/- | Md/- | P1-05, P3-12 |
| [P3-08](https://github.com/FilipeOliveira94/plantao/issues/36) | Report a problem with a case | A link in the feedback screen opens a prefilled GitHub issue with the case id. Feeds the physician review. | Lo/Lo | Sm/Sm | none |
| [P3-09](https://github.com/FilipeOliveira94/plantao/issues/62) | Daily and weekly goals | Three small goals each day and one each week, drawn from a date seed so every player gets the same ones (for example "3 estrelas num caso pediátrico", "um plantão sem exame desnecessário", "atenda na UPA"). Each goal pays XP. The menu shows today's goals with progress and the time left. Works without a backend. | Lo/- | Md/- | P3-01 |
| [P3-10](https://github.com/FilipeOliveira94/plantao/issues/63) | Spaced review of missed cases | Cases finished below 3 stars come back for review after 1, 3 and 7 days, in a "Para revisar hoje" list on the menu, with a new option order. Each case gets a mastery state (new, learning, mastered) that the logbook shows. Uses existing cases only. | Lo/- | Md/- | P3-05 |
| [P3-11](https://github.com/FilipeOliveira94/plantao/issues/64) | Progress after the top level | Level 8 is reached at 9,000 XP and nothing follows; after P3-12 the top title is Professor(a). After the top level, XP keeps counting toward something visible: per-specialty mastery or repeatable ranks, shown on the career screen. | Lo/- | Sm/- | P3-02, P3-03, P3-12 |
| [P3-12](https://github.com/FilipeOliveira94/plantao/issues/74) | Career ladder from Acadêmico to Professor | Ten titles with wider XP gaps: Acadêmico(a), Interno(a), Residente R1 to R5, Assistente, Preceptor(a), Professor(a). Saves keep their XP and the level is recomputed. Unlocks and post-top progress move to the new ladder. | Lo/- | Sm/- | P3-02 |
| [P3-13](https://github.com/FilipeOliveira94/plantao/issues/82) | Career stats (after the MVP) | Not needed in the MVP (v0.x). The career screen gains stats from the local save: average shift length (real time and game clock), shifts started and finished, success rate (correct diagnosis, correct management, share of 3-star cases), unnecessary tests per case, cases seen out of the total per specialty, days played and total time played, broken down per specialty and unit. The stats read the per-shift history of P3-20. | Lo/- | Md/- | P3-02, P3-20 |
| [P3-14](https://github.com/FilipeOliveira94/plantao/issues/83) | Resume a shift in progress | Autosave a shift in progress (shift, encounters, clock, pending tests, seed state) and offer to resume it after a reload. Split from P3-01 because the `Shift` shape is still changing in P1-04 to P1-06. | Med/- | Md/- | P3-01, P1-06 |
| [P3-15](https://github.com/FilipeOliveira94/plantao/issues/107) | Endless mode with a streak ranking | "Modo infinito": one patient at a time, no unit or queue, random cases without repeats, until the first wrong final diagnosis. Untimed and timed variants (timed uses the P1-05 budget and the P1-11 clock). A local top-streaks ranking per variant in the save. The plan settles unit resources without a unit and what happens when the pool runs out. Existing cases for now; generated cases (P7-05) later. | Med/- | Md/- | P1-05, P1-11 |
| [P3-16](https://github.com/FilipeOliveira94/plantao/issues/108) | Quick mode | "Modo rápido": each case as a short vignette with five shuffled diagnosis options and immediate feedback. A `vignette` per case that uses only findings already in the case, checked by `validate-cases`; vignettes in one PR per specialty, cases stay "pending". Existing cases for now; generated cases (P7-05) later, each with a vignette. | Hi/- | Md/- | P1-03 |
| [P3-17](https://github.com/FilipeOliveira94/plantao/issues/109) | Optional case rating | A subtle, optional 1 to 5 star row on the feedback screen; never blocks the flow, can be changed or cleared, stored in the local save. Sending ratings is P5-03's job. | Lo/- | Sm/- | none |
| [P3-18](https://github.com/FilipeOliveira94/plantao/issues/110) | Requested features page | "Sugestões" from the menu: requested and planned features with their status, from a data file in the repo, and a button that opens a prefilled GitHub issue. A form without a GitHub account is P5-06. | Lo/- | Sm/- | none |
| [P3-19](https://github.com/FilipeOliveira94/plantao/issues/120) | Comments on every option | Every diagnosis and management option, the correct one included, gets a short pt-BR comment on why it is right or wrong for this case, pointing to what the case shows or to its references. The feedback screen lists every option with its comment and marks the correct one and the one chosen. `validate-cases` checks every option has one. One PR per specialty; cases stay "pending". The plan decides with Filipe whether P3-06 closes as covered. | Hi/- | Md/- | P1-10 |
| [P3-20](https://github.com/FilipeOliveira94/plantao/issues/149) | Shift history | "Histórico de plantões": one row per finished shift (date, unit, seen and unseen, stars, XP, satisfaction), opening to its cases. The save keeps the last N shifts, with a migration. | Med/- | Md/- | P3-01 |
| [P3-21](https://github.com/FilipeOliveira94/plantao/issues/192) | Four more cases per specialty | 12 new cases, 4 per specialty, following `docs/MEDICAL-CONTENT.md` and added to `docs/REVIEW-STATUS.md` as pending. Internal medicine at the UBS gets a new non-follow-up case, so every unit has 5 eligible cases on a first shift. | Hi/- | Lg/- | none |

## P4: A sense of place

| ID | Issue | Scope | Expected/Seen Risk | Expected/Seen Size | Depends on |
| --- | --- | --- | --- | --- | --- |
| [P4-01](https://github.com/FilipeOliveira94/plantao/issues/37) | Art direction and asset sources | A short doc: style for backdrops, building scale per unit type (a small health post is not a tower block), license rules, `CREDITS.md` created. | Lo/Lo | Sm/Sm | none |
| [P4-02](https://github.com/FilipeOliveira94/plantao/issues/38) | Unit cards with the place | Each menu card shows its city: landmark, landscape, building at the right scale. | Lo/- | Sm/- | P4-01, P4-06 |
| [P4-03](https://github.com/FilipeOliveira94/plantao/issues/39) | Scene backdrop per unit | The room shows where it is: view through the window, weather and light (rain in Belém, cold light in Curitiba), furniture and wear matching the unit type. | Lo/- | Md/- | P4-01 |
| [P4-04](https://github.com/FilipeOliveira94/plantao/issues/40) | Small-town units | Add units outside state capitals (a rural health post, a small-town hospital) with the resources they would really have. | Med/- | Sm/- | P4-03 |
| [P4-05](https://github.com/FilipeOliveira94/plantao/issues/41) | Background music per unit | An original chiptune track per unit, synthesized with WebAudio, with rainy versions (the music plus rain) and a volume control. Replaced the first scope (rain, fans, PICU monitors, waiting-room noise) at Filipe's request. | Lo/Lo | Sm/Sm | none |
| [P4-06](https://github.com/FilipeOliveira94/plantao/issues/75) | Fictional unit names | Units keep their real city and state but get invented names; today three use real neighborhoods and may match real services, and "Hospital Universitário" in Porto Alegre may read as a real one. The rule goes in the docs so new units follow it. Runs before P0-04 (`docs/LEGAL-REVIEW.md`). | Lo/Lo | Sm/Sm | none |
| [P4-07](https://github.com/FilipeOliveira94/plantao/issues/171) | In-game intro trailer, ending on CPR | A few seconds of a shift in the game's own Canvas scene (arrival, waiting room, consultation) ending on a team doing CPR, drawn as current guidelines describe it, with the guideline cited. Plays on the first visit, replays from a button, skippable, a still frame under reduced motion. | Med/- | Md/- | none |

## P5: Online features (need the backend decision)

| ID | Issue | Scope | Expected/Seen Risk | Expected/Seen Size | Depends on |
| --- | --- | --- | --- | --- | --- |
| [P5-01](https://github.com/FilipeOliveira94/plantao/issues/42) | ADR: backend and privacy | Cloudflare Pages is chosen. Decide the data store (D1 or KV), what is stored, consent text, retention and deletion under LGPD. No code. | Hi/- | Sm/- | none |
| [P5-02](https://github.com/FilipeOliveira94/plantao/issues/43) | Hosting and deploy | The game moves from GitHub Pages (P0-04) to Cloudflare Pages, with preview builds per PR and a production release that only Filipe triggers. | Hi/- | Md/- | P5-01 |
| [P5-03](https://github.com/FilipeOliveira94/plantao/issues/44) | Player-wide answer stats | Anonymous counts per case and option. After answering, feedback shows the share of players who chose each diagnosis and plan, hidden below a minimum sample. Also collects the optional case ratings of P3-17. | Hi/- | Md/- | P5-01, P1-01 |
| [P5-04](https://github.com/FilipeOliveira94/plantao/issues/45) | Accounts and cloud save | Sign in, sync the save between devices, merge with the local save. | Hi/- | Lg/- | P5-01, P3-01 |
| [P5-05](https://github.com/FilipeOliveira94/plantao/issues/46) | Daily leaderboard | Ranking for the daily shift, with a display name the player chooses. The ranking shows on the career screen, next to the player's own stats (P3-13). | Hi/- | Md/- | P5-04, P3-04 |
| [P5-06](https://github.com/FilipeOliveira94/plantao/issues/113) | Requests and case reports through a site form | Feature requests (P3-18) and case problem reports (P3-08) from a form, no GitHub account needed. A Pages Function validates, rate-limits and filters the input, then opens the labeled GitHub issue with a token kept on the backend. The form says the text becomes public. | Hi/- | Md/- | P5-01, P5-02, P3-08, P3-18 |

## P6: Content and depth

| ID | Issue | Scope | Expected/Seen Risk | Expected/Seen Size | Depends on |
| --- | --- | --- | --- | --- | --- |
| [P6-01](https://github.com/FilipeOliveira94/plantao/issues/48) | Twenty cases per specialty | 12 more for internal medicine, 12 for pediatrics, 13 for PICU, in PRs of up to 4 cases. Internal medicine includes cases whose right disposition is transfer. New cases are written for specific units, so each unit's pool overlaps little or not at all with the others; existing cases keep their settings (Filipe, 2026-11-29). | Hi/- | Md/- | P1-02 |
| [P6-02](https://github.com/FilipeOliveira94/plantao/issues/49) | Diagnosis by search | The player types and picks from a diagnosis list instead of choosing among five options, which removes recognition cues. Needs a curated diagnosis list. | Hi/- | Md/- | P1-03 |
| [P6-03](https://github.com/FilipeOliveira94/plantao/issues/50) | Structured prescribing | Drug, dose and route form with weight-based checks for pediatric cases. | Hi/- | Lg/- | none |
| [P6-04](https://github.com/FilipeOliveira94/plantao/issues/51) | Follow-ups across shifts | The same patient returns in a later shift; "patients under follow-up" persist in the save. | Hi/- | Lg/- | P3-01 |
| [P6-05](https://github.com/FilipeOliveira94/plantao/issues/52) | Referral and bed regulation | Deciding where the patient goes (home, observation, transfer, bed request) as its own step, with the limits of each unit. Every case gets it, so transfer is never a giveaway; missing a needed transfer, or transferring a patient who can stay, caps the case score. | Hi/- | Md/- | P1-09 |
| [P6-06](https://github.com/FilipeOliveira94/plantao/issues/53) | New specialties | Family medicine, adult emergency, neonatology, OB/GYN, psychiatry. One issue per specialty when it starts. | Hi/- | Lg/- | P6-01 |
| [P6-07](https://github.com/FilipeOliveira94/plantao/issues/86) | Per-case consultation time budgets | Set `consultMinutes` on each case whose triage default does not fit it, and document the field in `docs/MEDICAL-CONTENT.md`. Cases stay "pending" in `REVIEW-STATUS.md`. | Hi/- | Sm/- | P1-05 |
| [P6-08](https://github.com/FilipeOliveira94/plantao/issues/111) | Unrelated complaints that mislead | Some cases carry a complaint from an unrelated condition (for example long-standing tension headaches), tagged in the data with its own reference and named in feedback. `docs/MEDICAL-CONTENT.md` rules: plausible for the patient, not part of the real diagnosis, never a red flag that changes the right management. Pilot of 2 or 3 cases per specialty, one PR each, cases stay "pending". | Hi/- | Md/- | none |
| [P6-09](https://github.com/FilipeOliveira94/plantao/issues/179) | Case variants | Each case may declare what varies and within what range (name, look, age, sex where allowed, vitals within its triage color, complaint wording, arrival time); a seeded shift draws a variant. Findings, results, diagnosis, management and `harmful` flags stay fixed unless a referenced range is declared; the validator checks every variant. | Hi/- | Md/- | none |
| [P6-10](https://github.com/FilipeOliveira94/plantao/issues/181) | Physician review of every case (v1.0 gate) | A physician of each specialty reviews every case; corrections go in as content PRs; only Filipe or the reviewer marks a row reviewed; no `TODO(medical review)` remains, and a check fails while a row is pending. | Hi/- | Lg/- | P0-11 |

## P7: Clinical course

| ID | Issue | Scope | Expected/Seen Risk | Expected/Seen Size | Depends on |
| --- | --- | --- | --- | --- | --- |
| [P7-01](https://github.com/FilipeOliveira94/plantao/issues/76) | Care in stages | An encounter has several decision points over time: stabilization, reassessment with results and response, definitive plan and disposition. The case schema gains stages; existing cases still play as one stage. One pilot case per specialty. | Hi/- | Lg/- | P1-08 |
| [P7-02](https://github.com/FilipeOliveira94/plantao/issues/77) | Wrong choices change the course | A wrong or harmful choice changes the next stage (worse vitals, a complication, a rescue stage), up to death when the literature supports it. Feedback shows the course and what would have changed it. | Hi/- | Lg/- | P7-01 |
| [P7-03](https://github.com/FilipeOliveira94/plantao/issues/78) | Intercurrences during care | Clinical events in a patient already under care, fitted to the unit (anaphylaxis, seizure, desaturation, accidental extubation in the PICU), each with its own decision and references. | Hi/- | Lg/- | P7-01 |
| [P7-04](https://github.com/FilipeOliveira94/plantao/issues/79) | Cases that worsen, up to cardiac arrest | Cases that grow in complexity over the stages (sepsis to shock, asthma to respiratory failure), including an arrest stage that follows current ACLS/PALS. | Hi/- | Lg/- | P7-01, P3-07 |
| [P7-05](https://github.com/FilipeOliveira94/plantao/issues/80) | Endless random cases (long-term) | Not scheduled. Cases generated from vetted templates that vary age, weight, vitals and history within the template's evidence. Starts with an ADR on the template model, review and whether LLM generation is allowed. Generated cases also feed endless mode (P3-15) and quick mode (P3-16). | Hi/- | Lg/- | P6-01, P7-01 |
| [P7-06](https://github.com/FilipeOliveira94/plantao/issues/112) | AI-driven live consultation (idea, long-term) | Not scheduled, not settled. The player talks freely and an AI patient answers only from the case's facts. Starts with an ADR: fit with the case model, backend for the API key, LLM egress and consent, scoring of free questions, cost and fallback. | Hi/- | Lg/- | P5-01, P0-03 |
| [P7-07](https://github.com/FilipeOliveira94/plantao/issues/129) | Lay mode for non-physicians (idea, blocked on legal clearance) | Not scheduled, not cleared. A mode for people who like games and problem solving but can't answer the cases with medical knowledge, which could lead them on to the doctor mode. Will not be implemented until its legal scope is cleared (`docs/LEGAL-REVIEW.md`, "Possible future: lay mode"): a lawyer's view on the Ato Médico and the ECA Digital, P0-07 merged after a public release, a content design with no doses, drug names or prescriptions, and Filipe's go-ahead. | Hi/- | Lg/- | P0-07 |

## Suggested order

1. From the 2026-11-29 playtest, easiest and most valuable first: P0-08 (so production stops changing on every merge), then P2-13, P2-15, P2-14, P2-16, then P1-15 and P1-14, then P2-18, P2-17 and P3-20. P2-19 comes last, after P2-18.
   From the 2026-11-30 playtest: P2-26 first (small, in v0.2.1), then P3-21 (in v0.3.0, physician review as cases allow).
2. Quick wins that fix what the playtest noticed first: P1-01, P1-02, P2-05, P2-06, P3-02, P0-01, P0-02, P4-06.
3. Go online before the P3 work: P0-03, P4-06, then P0-04 as a private release. Before a public release or advertising: P0-07 and the lawyer items in `docs/LEGAL-REVIEW.md`. P0-06 can follow at any time, since P1-10 has merged.
4. Make time matter: P1-04, P1-05, P1-06, P1-11, P1-12, P1-13, then P2-02, P2-03 and P2-12 to show it.
5. Make the screen lead the player: P2-01, P2-07, P2-04, then P2-08.
6. Keep the player: P3-12, P3-01, P3-04, P3-14, P3-09, P3-03, P3-05, P3-10, P3-11. P3-13 comes after the MVP. New modes and community: P3-17, P3-18, P3-15, P3-16.
7. Content fairness, in parallel as review capacity allows: P1-03, P1-10, P3-06, P3-19, P6-01, P6-08.
8. Place and polish: P4, P2-09 to P2-11.
9. Online: P5, starting with the ADR (P5-01).
10. Clinical course: P7-01, then P7-02, P7-03 and P7-04. P3-07 before P7-04. P7-05 and P7-06 are long-term and not scheduled. P7-07 waits for legal clearance.
