# Epics migration: FilipeOliveira94/plantao

<!-- The audit thread's proposal and, once Filipe approves it, the mapping file that `change-ledger migrate --plan` applies.
     Keep every section, in this order, with these headings and columns, so the five proposals read side by side.
     Rules: ~/.agents/claude/frameworks/epics-migration.md. migrate reads only the header list and the tables of sections 3–6. -->

- **Repo:** FilipeOliveira94/plantao
- **Prefix:** PLT
- **Hi areas:** medical-content, legal, deploy, personal-data, agent-ci
- **Report labels:** release

## 1. Summary

| Measure | Count |
| --- | --- |
| Issues, open | 46 |
| Issues, closed | 63 (one, #194, carries the Report label `release` and needs no row) |
| Epics proposed (new / from existing issues) | 10 / 0 |
| Milestones open / closed | 3 / 10 (v0.1.0 created closed; v0.6.0 to v1.2.0 and Later emptied, for Filipe to close) |
| keep | 77 |
| later | 27 |
| merge | 1 |
| not-planned | 0 |
| completed (commit found) | 3 |
| flag | 0 |
| Labels renamed / deleted / kept | 7 / 17 / 1 |

A browser game for physicians at v0.2.1 (private release), built in about a week of fast issue work: 109 issues, 63 closed, every closed one traced to a PR or a merge commit. The phases P0–P7 were themes that ran across releases, so the 10 epics are cut by problem area instead (time, progression, answers, cases, clinical course, presentation, modes, player data, community, release). The 3 open milestones are the next three releases; the 7 later milestones are emptied into the later sections and the old grouping survives in `docs/history/ROADMAP-phases.md`.

## 2. Project block

| Line | Value | Why |
| --- | --- | --- |
| Framework | epics | |
| ID prefix | PLT | the agreed prefix |
| Hi areas | medical-content, legal, deploy, personal-data, agent-ci | `medical-content` (project area): any case content in `src/data` (findings, results, diagnosis, management, doses, `harmful` flags, references) and the rules in `docs/MEDICAL-CONTENT.md`; physician review stays the v1.0 gate (`docs/REVIEW-STATUS.md`), per specialty later. `legal`: the disclaimer (`src/data/about.js`, must match `docs/LEGAL-REVIEW.md`), age rating, `docs/LEGAL-REVIEW.md`. `deploy`: `pages.yml`, `release-ready.yml`, `tools/build-site.mjs`, `smoke-pages.mjs`, `release-ready.mjs`, tags and Pages settings. `personal-data`: player data and privacy once a backend exists (P5); the local save stays Med. `agent-ci`: `AGENTS.md`, `CLAUDE.md`, `.claude/`, `ci.yml` and its required checks. Shared names per decision 5 |
| Release notes | src/data/changelog.js, pt-BR | players read the notes in the game's "Novidades" screen; `CHANGELOG.md` is written separately in English (decision 11), which the prerequisite PR sets up |
| Report labels | release | decision 6: `tools/release-ready.mjs` puts it on its "Release vX.Y.Z ready" notices (#194 and future ones); those automation issues are exempt from drift and need no row |

## 3. Labels

| Action | Label | New name | Issues |
| --- | --- | --- | --- |
| rename | bug | type:fix | 14 |
| rename | risk: Lo | risk:Lo | 45 |
| rename | risk: Med | risk:Med | 21 |
| rename | risk: Hi | risk:Hi | 41 |
| rename | size: Sm | size:Sm | 38 |
| rename | size: Md | size:Md | 52 |
| rename | size: Lg | size:Lg | 17 |
| delete | enhancement | | 31 |
| delete | documentation | | 3 |
| delete | accessibility | | 0 |
| delete | duplicate | | 0 |
| delete | good first issue | | 0 |
| delete | help wanted | | 0 |
| delete | invalid | | 0 |
| delete | question | | 0 |
| delete | wontfix | | 0 |
| delete | P0 foundations | | 13 |
| delete | P1 core loop | | 16 |
| delete | P2 shift screen | | 26 |
| delete | P3 progress | | 21 |
| delete | P4 place | | 7 |
| delete | P5 online | | 6 |
| delete | P6 content | | 11 |
| delete | P7 clinical course | | 7 |
| keep | release | | 1 |

## 4. Milestones

| Action | Title | New title | State | Due | Value delivered |
| --- | --- | --- | --- | --- | --- |
| create | v0.1.0 First playable shift online | | closed | | Physicians and friends can play a full timed shift in the browser: a triage queue, 23 referenced cases, a working hypothesis, a career ladder and a guided first shift. |
| rename | v0.2.0 | v0.2.0 Fair scores and a clearer shift screen | closed | | Scores and badges reflect mistakes, the shift screen explains itself, a reload resumes the shift, and production changes only on a release. |
| rename | v0.2.1 | v0.2.1 Playable on phones, with rewards and lives | closed | | The game plays well on a phone, rewards right answers, gives each shift Splins to lose, keeps a shift history and shows what is new. |
| rename | v0.3.0 | v0.3.0 Keep the player | open | | Players have reasons to come back: a daily shift, goals, unlocks at every level, a logbook with spaced review, more cases, and fairer waiting rules. |
| rename | v0.4.0 | v0.4.0 A new look and a sense of place | open | | The game looks and feels new on a phone, and each unit shows its city, weather and type of place. |
| rename | v0.5.0 | v0.5.0 Varied cases | open | | Replays feel new: twenty cases per specialty, case variants and a quick mode. |
| keep | v0.6.0 | | closed | | Was "Fair feedback and content"; its issues move to the later sections. |
| keep | v0.7.0 | | closed | | Was "Clinical course"; its issues move to the later sections. |
| keep | v0.8.0 | | closed | | Was "Online"; its issues move to the later sections. |
| keep | v1.0.0 | | closed | | Was the first final release (every case reviewed by a physician); its gate issues move to the later sections (Q2). |
| keep | v1.1.0 | | closed | | Was "Endless cases"; its issues move to the later sections. |
| keep | v1.2.0 | | closed | | Was "Emergencies and specialties"; its issues move to the later sections. |
| keep | Later | | closed | | Was the unscheduled list; later work now has no milestone. |

## 5. Epics

| Slug | Issue | Title | Definition |
| --- | --- | --- | --- |
| shift-time | new | Shift time | What time costs during a shift: the clock, the queue, consultation budgets, waiting, test durations and events, as the player sees them. |
| progression | new | Progression | What the player earns from play, from a case's score and Splins up to career titles, unlocks, goals, the logbook and the shift history. |
| answers | new | Answers | How the game asks for the player's diagnosis and management, keeps the choices fair, and explains each option afterwards. |
| case-library | new | Case library | Which clinical cases exist, how they vary, and the content rules and physician review that keep them correct. |
| clinical-course | new | Clinical course | How a patient's condition changes over care: deterioration, stages, consequences of choices, death, intercurrences, disposition and follow-up. |
| presentation | new | Presentation | How the game looks and sounds on every device: screens, scene, places, characters, music and accessibility. |
| game-modes | new | Game modes | Ways to play outside a unit shift: endless, quick, lay and AI-consultation modes. |
| player-data | new | Player data | Where a player's data lives: the local save, its migrations, resume, the backend's privacy model and accounts with cloud sync. |
| community | new | Community | What players send us or share with each other: case reports, ratings, feature requests, answer stats and leaderboards. |
| release | new | Release | Getting a build to players safely: CI, deploys, versions, release notes and the legal clearance each release scope needs. |

## 6. Issues

Sorted by Action (keep, later, merge, not-planned, completed, flag), then Epic, then issue number.

| Issue | Action | Title | Epic | Type | Risk | Size | Hi | Milestone | Blocked by | Commit | Into | Body | Comment |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| #10 | keep |  | answers | user-requested | Lo | Sm |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #11 | keep |  | answers | user-requested | Hi | Md | medical-content | v0.1.0 First playable shift online |  |  |  |  |  |
| #16 | keep |  | answers | planned | Med | Md |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #47 | keep |  | answers | user-requested | Lo | Sm |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #72 | keep |  | answers | user-requested | Hi | Md | medical-content | v0.1.0 First playable shift online |  |  |  |  |  |
| #126 | keep |  | answers | maintenance | Hi | Md | medical-content | v0.1.0 First playable shift online |  |  |  |  |  |
| #48 | keep |  | case-library | planned | Hi | Md | medical-content | v0.5.0 Varied cases |  |  |  | docs/history/issue-bodies/48.md |  |
| #122 | keep |  | case-library | maintenance | Hi | Sm | medical-content | v0.1.0 First playable shift online |  |  |  |  |  |
| #158 | keep |  | case-library | maintenance | Hi | Sm | medical-content | v0.2.0 Fair scores and a clearer shift screen |  |  |  |  |  |
| #179 | keep |  | case-library | planned | Hi | Md | medical-content | v0.5.0 Varied cases |  |  |  | docs/history/issue-bodies/179.md |  |
| #192 | keep |  | case-library | user-requested | Hi | Lg | medical-content | v0.3.0 Keep the player |  |  |  | docs/history/issue-bodies/192.md |  |
| #15 | keep |  | clinical-course | planned | Hi | Lg | medical-content | v0.1.0 First playable shift online |  |  |  |  |  |
| #36 | keep |  | community | planned | Lo | Sm |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #109 | keep |  | community | planned | Lo | Sm |  | v0.3.0 Keep the player |  |  |  | docs/history/issue-bodies/109.md |  |
| #110 | keep |  | community | planned | Lo | Sm |  | v0.3.0 Keep the player |  |  |  | docs/history/issue-bodies/110.md |  |
| #108 | keep |  | game-modes | planned | Hi | Md | medical-content | v0.5.0 Varied cases |  |  |  | docs/history/issue-bodies/108.md |  |
| #29 | keep |  | player-data | user-requested | Med | Md |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #83 | keep |  | player-data | planned | Med | Md |  | v0.2.0 Fair scores and a clearer shift screen |  |  |  |  |  |
| #18 | keep |  | presentation | planned | Lo | Md |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #21 | keep |  | presentation | planned | Lo | Md |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #22 | keep |  | presentation | user-requested | Lo | Sm |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #23 | keep |  | presentation | planned | Lo | Sm |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #24 | keep |  | presentation | user-requested | Lo | Md |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #25 | keep |  | presentation | user-requested | Lo | Lg |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #26 | keep |  | presentation | planned | Lo | Md |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #27 | keep |  | presentation | planned | Lo | Md |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #28 | keep |  | presentation | planned | Lo | Md |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #37 | keep |  | presentation | maintenance | Lo | Sm |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #38 | keep |  | presentation | planned | Lo | Sm |  | v0.4.0 A new look and a sense of place |  |  |  | docs/history/issue-bodies/38.md |  |
| #39 | keep |  | presentation | planned | Lo | Md |  | v0.4.0 A new look and a sense of place |  |  |  | docs/history/issue-bodies/39.md |  |
| #40 | keep |  | presentation | planned | Med | Sm |  | v0.4.0 A new look and a sense of place | #39 |  |  | roadmap |  |
| #41 | keep | Background music per unit | presentation | planned | Lo | Sm |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #142 | keep |  | presentation | fix | Lo | Sm |  | v0.2.0 Fair scores and a clearer shift screen |  |  |  |  |  |
| #143 | keep |  | presentation | fix | Lo | Sm |  | v0.2.0 Fair scores and a clearer shift screen |  |  |  |  |  |
| #147 | keep |  | presentation | fix | Lo | Md |  | v0.2.1 Playable on phones, with rewards and lives |  |  |  |  |  |
| #148 | keep |  | presentation | user-requested | Lo | Lg |  | v0.4.0 A new look and a sense of place |  |  |  | docs/history/issue-bodies/148.md |  |
| #169 | keep |  | presentation | fix | Lo | Sm |  | v0.2.1 Playable on phones, with rewards and lives |  |  |  |  |  |
| #170 | keep |  | presentation | fix | Lo | Sm |  | v0.2.1 Playable on phones, with rewards and lives |  |  |  |  |  |
| #171 | keep |  | presentation | user-requested | Med | Md |  | v0.2.1 Playable on phones, with rewards and lives |  |  |  |  |  |
| #176 | keep |  | presentation | fix | Lo | Sm |  | v0.2.1 Playable on phones, with rewards and lives |  |  |  |  |  |
| #177 | keep |  | presentation | fix | Lo | Sm |  | v0.2.1 Playable on phones, with rewards and lives |  |  |  |  |  |
| #178 | keep |  | presentation | fix | Lo | Sm |  | v0.2.1 Playable on phones, with rewards and lives |  |  |  |  |  |
| #30 | keep |  | progression | user-requested | Lo | Md |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #31 | keep |  | progression | user-requested | Lo | Md |  | v0.3.0 Keep the player |  |  |  | docs/history/issue-bodies/31.md |  |
| #32 | keep |  | progression | planned | Med | Md |  | v0.3.0 Keep the player |  |  |  | docs/history/issue-bodies/32.md |  |
| #33 | keep |  | progression | planned | Lo | Md |  | v0.3.0 Keep the player |  |  |  | roadmap |  |
| #35 | keep |  | progression | user-requested | Med | Md |  | v0.3.0 Keep the player |  |  |  | docs/history/issue-bodies/35.md |  |
| #62 | keep |  | progression | planned | Lo | Md |  | v0.3.0 Keep the player |  |  |  | docs/history/issue-bodies/62.md |  |
| #63 | keep |  | progression | planned | Lo | Md |  | v0.3.0 Keep the player | #33 |  |  | roadmap |  |
| #64 | keep |  | progression | planned | Lo | Sm |  | v0.3.0 Keep the player | #31 |  |  | roadmap |  |
| #74 | keep |  | progression | user-requested | Lo | Sm |  | v0.2.0 Fair scores and a clearer shift screen |  |  |  |  |  |
| #141 | keep |  | progression | user-requested | Med | Md |  | v0.2.0 Fair scores and a clearer shift screen |  |  |  |  |  |
| #146 | keep |  | progression | user-requested | Lo | Md |  | v0.2.1 Playable on phones, with rewards and lives |  |  |  |  |  |
| #149 | keep |  | progression | user-requested | Med | Md |  | v0.2.1 Playable on phones, with rewards and lives |  |  |  |  |  |
| #164 | keep |  | progression | planned | Med | Md |  | v0.2.1 Playable on phones, with rewards and lives |  |  |  |  |  |
| #191 | keep |  | progression | fix | Lo | Sm |  | v0.2.1 Playable on phones, with rewards and lives |  |  |  |  |  |
| #8 | keep |  | release | infrastructure | Med | Md |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #9 | keep |  | release | maintenance | Lo | Sm |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #105 | keep |  | release | research | Hi | Md | legal | v0.1.0 First playable shift online |  |  |  |  |  |
| #106 | keep |  | release | visibility | Hi | Md | deploy | v0.1.0 First playable shift online |  |  |  |  |  |
| #139 | keep |  | release | infrastructure | Hi | Md | deploy | v0.2.0 Fair scores and a clearer shift screen |  |  |  |  |  |
| #157 | keep |  | release | fix | Lo | Sm |  | v0.2.0 Fair scores and a clearer shift screen |  |  |  |  |  |
| #168 | keep |  | release | infrastructure | Med | Md |  | v0.2.0 Fair scores and a clearer shift screen |  |  |  |  |  |
| #174 | keep |  | release | infrastructure | Med | Md |  | v0.2.1 Playable on phones, with rewards and lives |  |  |  |  |  |
| #200 | keep |  | release | infrastructure | Med | Sm |  | v0.3.0 Keep the player |  |  |  |  |  |
| #12 | keep |  | shift-time | user-requested | Med | Md |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #13 | keep |  | shift-time | user-requested | Med | Md |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #14 | keep |  | shift-time | user-requested | Med | Md |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #17 | keep |  | shift-time | user-requested | Med | Sm |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #19 | keep |  | shift-time | user-requested | Lo | Md |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #20 | keep |  | shift-time | user-requested | Lo | Sm |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #73 | keep |  | shift-time | user-requested | Lo | Sm |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #94 | keep |  | shift-time | planned | Med | Md |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #95 | keep |  | shift-time | planned | Hi | Sm | medical-content | v0.1.0 First playable shift online |  |  |  |  |  |
| #96 | keep |  | shift-time | fix | Med | Sm |  | v0.1.0 First playable shift online |  |  |  |  |  |
| #140 | keep |  | shift-time | fix | Med | Md |  | v0.3.0 Keep the player |  |  |  | docs/history/issue-bodies/140.md |  |
| #144 | keep |  | shift-time | user-requested | Lo | Sm |  | v0.2.0 Fair scores and a clearer shift screen |  |  |  |  |  |
| #49 | later |  | answers | planned | Hi | Md | medical-content | - |  |  |  | docs/history/issue-bodies/49.md |  |
| #50 | later |  | answers | planned | Hi | Lg | medical-content | - |  |  |  | roadmap |  |
| #120 | later |  | answers | planned | Hi | Md | medical-content | - |  |  |  | docs/history/issue-bodies/120.md |  |
| #53 | later |  | case-library | planned | Hi | Lg | medical-content | - | #48 |  |  | roadmap |  |
| #80 | later |  | case-library | user-requested | Hi | Lg | medical-content | - | #48, #76 |  |  | roadmap |  |
| #111 | later |  | case-library | planned | Hi | Md | medical-content | - |  |  |  | roadmap |  |
| #181 | later |  | case-library | planned | Hi | Lg | medical-content | - | #180 |  |  | docs/history/issue-bodies/181.md |  |
| #51 | later |  | clinical-course | planned | Hi | Lg | medical-content | - |  |  |  | docs/history/issue-bodies/51.md |  |
| #52 | later |  | clinical-course | planned | Hi | Md | medical-content | - |  |  |  | docs/history/issue-bodies/52.md |  |
| #76 | later |  | clinical-course | user-requested | Hi | Lg | medical-content | - |  |  |  | docs/history/issue-bodies/76.md |  |
| #77 | later |  | clinical-course | user-requested | Hi | Lg | medical-content | - | #76 |  |  | roadmap |  |
| #78 | later |  | clinical-course | user-requested | Hi | Lg | medical-content | - | #76 |  |  | roadmap |  |
| #79 | later |  | clinical-course | user-requested | Hi | Lg | medical-content | - | #76, #35 |  |  | roadmap |  |
| #165 | later |  | clinical-course | planned | Hi | Lg | medical-content | - |  |  |  | docs/history/issue-bodies/165.md |  |
| #44 | later |  | community | planned | Hi | Md | personal-data | - | #42 |  |  | roadmap |  |
| #46 | later |  | community | planned | Hi | Md | personal-data | - | #45, #32 |  |  | roadmap |  |
| #113 | later |  | community | planned | Hi | Md | personal-data | - | #42, #43, #110 |  |  | docs/history/issue-bodies/113.md |  |
| #107 | later |  | game-modes | planned | Med | Md |  | - |  |  |  | docs/history/issue-bodies/107.md |  |
| #112 | later |  | game-modes | research | Hi | Lg | personal-data,legal | - | #42 |  |  | roadmap |  |
| #129 | later |  | game-modes | planned | Hi | Lg | legal | - | #123 |  |  | roadmap |  |
| #42 | later |  | player-data | research | Hi | Sm | personal-data | - |  |  |  | roadmap |  |
| #45 | later |  | player-data | planned | Hi | Lg | personal-data | - | #42 |  |  | roadmap |  |
| #82 | later |  | progression | user-requested | Lo | Md |  | - |  |  |  | docs/history/issue-bodies/82.md |  |
| #43 | later |  | release | infrastructure | Hi | Md | deploy | - | #42 |  |  | docs/history/issue-bodies/43.md |  |
| #123 | later |  | release | research | Hi | Sm | legal | - |  |  |  | docs/history/issue-bodies/123.md |  |
| #180 | later |  | release | research | Hi | Sm | legal | - |  |  |  | docs/history/issue-bodies/180.md |  |
| #86 | later |  | shift-time | planned | Hi | Sm | medical-content | - |  |  |  | docs/history/issue-bodies/86.md |  |
| #34 | merge |  |  |  |  |  |  |  |  |  | #120 |  | P3-19 (#120) comments on every option, the chosen wrong one included, so it covers this scope (Filipe, 2026-12-02). |
| #75 | completed |  | presentation | user-requested | Lo | Sm |  | v0.1.0 First playable shift online |  | 9f7ac5e |  |  |  |
| #145 | completed |  | presentation | fix | Lo | Sm |  | v0.2.0 Fair scores and a clearer shift screen |  | 2933c34 |  |  |  |
| #197 | completed |  | release | fix | Hi | Sm | deploy | v0.3.0 Keep the player |  | 3a3a302 |  |  |  |

## 7. Questions for Filipe

All answered on 2026-12-02, through the round-2 decisions (`~/.local/share/epics-framework/decisions-2.md`) and this thread's questions. The rows above apply the answers.

1. **P3-06 vs P3-19** (#34). Answer: merge #34 into #120. The row is now `merge`, and Filipe closes #34 as not planned.
2. **`tools/release-ready.mjs`** (milestones v0.2.0 to v0.5.0; labels `bug`, `P6 content`, `release`). Answer: fix it first, in its own prerequisite PR, before `--yes`. That PR:
   - makes the script read the version prefix of a value-named title;
   - groups its draft by `type:fix` and `epic:case-library`;
   - covers decision 11: `CHANGELOG.md` becomes English and is no longer generated from `src/data/changelog.js`.
3. **Horizon** (#123, #180, #181; milestones v0.6.0 to Later). Answer: v0.3.0, v0.4.0 and v0.5.0 stay open. The v1.0 gate (P0-07, P0-11, P6-10) becomes a rule in `PROJECT_STATUS.md` and in the `release` epic doc.
4. **Types** (#105 to #113, #120, #129 and the 2026-11-26 backlog). Answer: decision 2.
   - `user-requested`: the issue came from using the product. That covers issues tied to a finding in the old roadmap's playtest table, a user-feedback row, or a "Source: playtest/user feedback" line in the body.
   - `planned`: the issue came from design. That covers the 2026-11-27/28 "Feature requests" and issues sourced "Filipe" or a plan review.
   - `research`: #42, #105, #112, #123, #180.
   - Decision 12: #106 (publishing the MVP) is `visibility`; #139, #168, #174 and #43 are `infrastructure`.
5. **Outdated scope** (#31, #48, #43). Answer: corrected Body files at `docs/history/issue-bodies/31.md`, `48.md` and `43.md`.
6. **Ledger** (#62; #11, #15, #72). Answer: re-file PR #65 off P3-09, and keep the roadmap's seen sizes in the new `ROADMAP.md`. The ledger edit runs with the docs PR.

## 8. Validation

`change-ledger migrate --plan docs/history/epics-migration.md` (dry run, 2026-12-02, with agent-config PR #32 merged):

```
FilipeOliveira94/plantao: 822 changes to make, 35 warnings, 0 errors; run again with --yes to apply
```

Errors: 0. Warnings: 35. Each one stays for a reason:

- **W6 (17):** #33, #40, #42, #44, #45, #46, #50, #53, #63, #64, #77, #78, #79, #80, #111, #112, #129. The old roadmap has no Acceptance column, so these bodies get "To be written when the issue is planned". Each issue's plan writes its acceptance (`issue-cycle` step 1).
- **W7 (18):** #31, #32, #35, #38, #39, #48, #49, #51, #52, #62, #76, #82, #86, #120, #140, #148, #165, #180. Every dependency these old bodies name is a closed issue, so each one is already met. Following phase-b step 3, they are dropped from Blocked by. Each issue's Body file in `docs/history/issue-bodies/` gets a line in its Scope: "Dependencies met before the epics migration: P4-01 (#37), …". `migrate` raises W7 whenever an old body has a `Depends on` line and Blocked by is empty, so these warnings stay even though each one is resolved.

Body shapes checked with `--show-body`: #33 (roadmap scope, acceptance to be written), #109 (Scope and Acceptance lifted from the old body), #148 (lifted, plus the met-dependencies line).

For Filipe, the dry run prints 7 milestone closes (v0.6.0, v0.7.0, v0.8.0, v1.0.0, v1.1.0, v1.2.0, Later) and 1 issue close (#34, not planned).

## 9. Docs

| File | Action | Target |
| --- | --- | --- |
| docs/ROADMAP.md | copy, frozen (before the rewrite) | docs/history/ROADMAP-phases.md (done in this branch) |
| docs/ROADMAP.md | rewrite from template | docs/ROADMAP.md: the Epics table, the v0.3.0, v0.4.0 and v0.5.0 tables, the later sections by type, then the delivered v0.2.1, v0.2.0 and v0.1.0 |
| — | new, from template | docs/PROJECT_STATUS.md: live v0.2.1 and `/dev/`, what the game has, 0 of 23 cases reviewed, the private release scope, the v1.0 gate rule |
| — | new, from template | docs/epics/<slug>.md, one per epic (10). The old roadmap's decisions, playtest findings and five feedback tables are split into them by topic |
| — | new | docs/history/issue-bodies/<N>.md: 28 Body files. 13 lift Scope and Acceptance unchanged from their issue bodies (#140 also gets Filipe's rule from its comment); 3 carry corrected scope (#31, #43, #48); 12 copy the roadmap scope only to add the met-dependencies line (W7). Each of the 18 W7 issues has that line |
| AGENTS.md | edit | the block lines of section 2; "Current state" points to `docs/PROJECT_STATUS.md`; "Roadmap" is rewritten for epics |
| README.md | edit | "What's in v0.1" becomes current; "Release schedule" and Layout lines point to milestones and the new roadmap (`tools/test-site.mjs` reads the README, so the PR runs full CI) |

The repo has no `PROJECT_STATUS.md`, status log or `docs/decisions/` today, so nothing else moves to `docs/history/`. The `CHANGELOG.md` switch to English belongs to the prerequisite PR (Q2), not the docs PR.

## 10. Risks and notes

- **Sequence** (`epics-migration.md` steps 4 to 6): (1) the agent-config follow-up merges (done, PR #32); (2) final dry run; (3) the prerequisite PR #203 (`release-ready.mjs`, the English `CHANGELOG.md`, the PR-text check) merges; (4) `--yes` on Filipe's yes; (5) the docs PR. The docs PR comes after the apply because the epic docs and the new `ROADMAP.md` link the epic issues, which only `--yes` creates. Applying before step 3 silently skips the v0.3.0 release notice.
- **IDs were renumbered once before.** On 2026-11-28, `main` gave P0-05 to #126, so #122 became P0-06 and #123 became P0-07 (see the comment on #123). Old comments on #123 say P0-06 when they mean #123. No two current issues share a legacy ID (V14 passes), but a search for "P0-06" also finds #123's old comments. The `Formerly` comments record only the final IDs.
- **Closed issues completed by a commit.** Their PRs did not say `Closes`:
  - #75: PR #130, 9f7ac5e
  - #145: PR #152, 2933c34
  - #197: PRs #199 and #202, 3a3a302
  - #194, the release notice: PR #195, e29fb99

  Six issues closed by a commit (#10, #36, #47, #73, #126, #177) already have a linked PR, so they are `keep`.
- **Bodies:** 17 open issues use `Body: roadmap`, and 28 use Body files. `migrate` strips the old pointer lines, rating tables and `Depends on` lines from the kept notes. One cosmetic leftover: where an old body used bold pseudo-headings (`**Scope**`, `**Acceptance**`), they stay in `## Notes` as empty bold lines, as `--show-body 109` shows. That is worth a follow-up in `kept_notes`; it does not block the apply.
- **`release` label:** a Report label (decision 6). #194 carries it, so it has no row and is exempt from drift. Future notices keep the `Release vX.Y.Z ready` title.
- **Dependencies:** only open-to-open "Depends on" pairs from the old roadmap become "blocked by" links (16). Dependencies on closed issues are already met, so they are dropped.
- **Seen ratings:** 22 closed issues have empty seen halves in the old roadmap. The new `ROADMAP.md` fills them from the ledger. Where the two disagree (P1-03, P1-07, P1-10), it keeps the roadmap's sizes (Q6).
- **Notes for the other proposals:**
  - `medical-review` is folded into `case-library`, and legal clearance into `release`, because every legal issue gates a release scope.
  - `presentation` is large (26 issues) but has only 4 open.
  - The Hi areas use the shared names (`legal`, `deploy`, `personal-data`, `agent-ci`) plus the project area `medical-content`.
- **Other worktrees:** `.claude/worktrees/p0-12-release-deploy` and `p2-16-figures` were not touched. No open PR edits `docs/ROADMAP.md`.
