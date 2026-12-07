# Roadmap

Attributes only. Scope and acceptance live in each GitHub issue; order lives in milestones and issue dependencies (within a milestone: dependencies first, then issue number). Rules: `~/.agents/claude/frameworks/epics.md`. The phase roadmap this replaced (P0 to P7, until 2026-12-02) is frozen in [docs/history/ROADMAP-phases.md](history/ROADMAP-phases.md).

Ratings are `expected/seen` on the scale in `~/.agents/claude/workflow.md`. Milestone start writes the expected halves; milestone end fills the seen halves from the change ledger (`change-ledger roadmap --write`) and sets Status. Other issue PRs leave the rows alone.

A row that adds or changes a time rule says how the player sees that time: clock times and bars on the fictitious shift clock, never scaled minutes (see [shift-time](epics/shift-time.md)).

## Epics

| Epic | Issue | Doc |
| --- | --- | --- |
| shift-time | [PLT-204](https://github.com/FilipeOliveira94/plantao/issues/204) | [docs/epics/shift-time.md](epics/shift-time.md) |
| progression | [PLT-205](https://github.com/FilipeOliveira94/plantao/issues/205) | [docs/epics/progression.md](epics/progression.md) |
| answers | [PLT-206](https://github.com/FilipeOliveira94/plantao/issues/206) | [docs/epics/answers.md](epics/answers.md) |
| case-library | [PLT-207](https://github.com/FilipeOliveira94/plantao/issues/207) | [docs/epics/case-library.md](epics/case-library.md) |
| clinical-course | [PLT-208](https://github.com/FilipeOliveira94/plantao/issues/208) | [docs/epics/clinical-course.md](epics/clinical-course.md) |
| presentation | [PLT-209](https://github.com/FilipeOliveira94/plantao/issues/209) | [docs/epics/presentation.md](epics/presentation.md) |
| game-modes | [PLT-210](https://github.com/FilipeOliveira94/plantao/issues/210) | [docs/epics/game-modes.md](epics/game-modes.md) |
| player-data | [PLT-211](https://github.com/FilipeOliveira94/plantao/issues/211) | [docs/epics/player-data.md](epics/player-data.md) |
| community | [PLT-212](https://github.com/FilipeOliveira94/plantao/issues/212) | [docs/epics/community.md](epics/community.md) |
| release | [PLT-213](https://github.com/FilipeOliveira94/plantao/issues/213) | [docs/epics/release.md](epics/release.md) |

## [v0.3.0 Keep the player](https://github.com/FilipeOliveira94/plantao/milestone/3)

Value: players have reasons to come back: a daily shift, goals, unlocks at every level, a logbook, more cases, and fairer waiting rules.

| ID | Title | Epic | Type | Milestone | Expected/Seen Risk | Expected/Seen Size | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [PLT-31](https://github.com/FilipeOliveira94/plantao/issues/31) | Unlocks for every level | progression | user-requested | v0.3.0 Keep the player | Lo/- | Md/- | Planned |
| [PLT-32](https://github.com/FilipeOliveira94/plantao/issues/32) | Daily shift | progression | planned | v0.3.0 Keep the player | Med/- | Md/- | Planned |
| [PLT-33](https://github.com/FilipeOliveira94/plantao/issues/33) | Logbook | progression | planned | v0.3.0 Keep the player | Lo/- | Md/- | Planned |
| [PLT-35](https://github.com/FilipeOliveira94/plantao/issues/35) | Difficulty follows the career level | progression | user-requested | v0.3.0 Keep the player | Med/- | Md/- | Planned |
| [PLT-62](https://github.com/FilipeOliveira94/plantao/issues/62) | Daily and weekly goals | progression | planned | v0.3.0 Keep the player | Lo/- | Md/- | Planned |
| [PLT-64](https://github.com/FilipeOliveira94/plantao/issues/64) | Progress after the top level | progression | planned | v0.3.0 Keep the player | Lo/- | Sm/- | Planned |
| [PLT-109](https://github.com/FilipeOliveira94/plantao/issues/109) | Optional 1-5 star rating of a case | community | planned | v0.3.0 Keep the player | Lo/- | Sm/- | Planned |
| [PLT-110](https://github.com/FilipeOliveira94/plantao/issues/110) | Requested features page | community | planned | v0.3.0 Keep the player | Lo/- | Sm/- | Planned |
| [PLT-140](https://github.com/FilipeOliveira94/plantao/issues/140) | Waiting and test-time rule gaps | shift-time | fix | v0.3.0 Keep the player | Med/- | Md/- | Planned |
| [PLT-192](https://github.com/FilipeOliveira94/plantao/issues/192) | Four more internal medicine cases | case-library | user-requested | v0.3.0 Keep the player | Hi/- | Lg/- | Planned |
| [PLT-197](https://github.com/FilipeOliveira94/plantao/issues/197) | A release tag on the deployed commit never goes live | release | fix | v0.3.0 Keep the player | Hi/Hi | Sm/Sm | Delivered |
| [PLT-200](https://github.com/FilipeOliveira94/plantao/issues/200) | CI: skip heavy jobs on docs-only PRs | release | infrastructure | v0.3.0 Keep the player | Med/Med | Sm/Sm | Delivered |
| [PLT-219](https://github.com/FilipeOliveira94/plantao/issues/219) | Four more pediatrics cases | case-library | user-requested | v0.3.0 Keep the player | Hi/- | Md/- | Planned |
| [PLT-220](https://github.com/FilipeOliveira94/plantao/issues/220) | Four more PICU cases | case-library | user-requested | v0.3.0 Keep the player | Hi/- | Md/- | Planned |
| [PLT-229](https://github.com/FilipeOliveira94/plantao/issues/229) | Random patient names | case-library | user-requested | v0.3.0 Keep the player | Lo/- | Md/- | Planned |

## [v0.4.0 A new look and a sense of place](https://github.com/FilipeOliveira94/plantao/milestone/4)

Value: the game looks and feels new on a phone, and each unit shows its city, weather and type of place.

| ID | Title | Epic | Type | Milestone | Expected/Seen Risk | Expected/Seen Size | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [PLT-38](https://github.com/FilipeOliveira94/plantao/issues/38) | Unit cards with the place | presentation | planned | v0.4.0 A new look and a sense of place | Lo/- | Sm/- | Planned |
| [PLT-39](https://github.com/FilipeOliveira94/plantao/issues/39) | Scene backdrop per unit | presentation | planned | v0.4.0 A new look and a sense of place | Lo/- | Md/- | Planned |
| [PLT-40](https://github.com/FilipeOliveira94/plantao/issues/40) | Small-town units | presentation | planned | v0.4.0 A new look and a sense of place | Med/- | Sm/- | Planned |
| [PLT-148](https://github.com/FilipeOliveira94/plantao/issues/148) | Design system v2, phone first | presentation | user-requested | v0.4.0 A new look and a sense of place | Lo/- | Lg/- | Planned |

## [v0.5.0 Varied cases](https://github.com/FilipeOliveira94/plantao/milestone/5)

Value: replays feel new: twenty cases per specialty, case variants and a quick mode.

| ID | Title | Epic | Type | Milestone | Expected/Seen Risk | Expected/Seen Size | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [PLT-48](https://github.com/FilipeOliveira94/plantao/issues/48) | Twenty cases per specialty | case-library | planned | v0.5.0 Varied cases | Hi/- | Md/- | Planned |
| [PLT-108](https://github.com/FilipeOliveira94/plantao/issues/108) | Quick mode: vignette and five diagnoses | game-modes | planned | v0.5.0 Varied cases | Hi/- | Md/- | Planned |
| [PLT-179](https://github.com/FilipeOliveira94/plantao/issues/179) | Case variants: varied shifts from the same cases | case-library | planned | v0.5.0 Varied cases | Hi/- | Md/- | Planned |

## Later

Unscheduled work, no milestone, by type. A new issue joins a milestone only when Filipe picks one. The v1.0 gate (age rating, lawyer review, physician review of every case) is a rule in [PROJECT_STATUS.md](PROJECT_STATUS.md) and the [release](epics/release.md) epic, not a milestone yet.

### User Requested Features

| ID | Title | Epic | Type | Milestone | Expected/Seen Risk | Expected/Seen Size | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [PLT-76](https://github.com/FilipeOliveira94/plantao/issues/76) | Care in stages | clinical-course | user-requested | - | Hi/- | Lg/- | Planned |
| [PLT-77](https://github.com/FilipeOliveira94/plantao/issues/77) | Wrong choices change the course | clinical-course | user-requested | - | Hi/- | Lg/- | Planned |
| [PLT-78](https://github.com/FilipeOliveira94/plantao/issues/78) | Intercurrences during care | clinical-course | user-requested | - | Hi/- | Lg/- | Planned |
| [PLT-79](https://github.com/FilipeOliveira94/plantao/issues/79) | Cases that worsen, up to cardiac arrest | clinical-course | user-requested | - | Hi/- | Lg/- | Planned |
| [PLT-80](https://github.com/FilipeOliveira94/plantao/issues/80) | Endless random cases (long-term) | case-library | user-requested | - | Hi/- | Lg/- | Planned |
| [PLT-82](https://github.com/FilipeOliveira94/plantao/issues/82) | Career stats (after the MVP) | progression | user-requested | - | Lo/- | Md/- | Planned |
| [PLT-222](https://github.com/FilipeOliveira94/plantao/issues/222) | Vote on requested features | community | user-requested | - | Hi/- | Sm/- | Planned |
| [PLT-233](https://github.com/FilipeOliveira94/plantao/issues/233) | High-acuity work needs the title for it | progression | user-requested | - | Med/- | Sm/- | Planned |

### Planned Features

| ID | Title | Epic | Type | Milestone | Expected/Seen Risk | Expected/Seen Size | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [PLT-44](https://github.com/FilipeOliveira94/plantao/issues/44) | Player-wide answer stats | community | planned | - | Hi/- | Md/- | Planned |
| [PLT-45](https://github.com/FilipeOliveira94/plantao/issues/45) | Accounts and cloud save | player-data | planned | - | Hi/- | Lg/- | Planned |
| [PLT-46](https://github.com/FilipeOliveira94/plantao/issues/46) | Daily leaderboard | community | planned | - | Hi/- | Md/- | Planned |
| [PLT-49](https://github.com/FilipeOliveira94/plantao/issues/49) | Diagnosis by search | answers | planned | - | Hi/- | Md/- | Planned |
| [PLT-50](https://github.com/FilipeOliveira94/plantao/issues/50) | Structured prescribing | answers | planned | - | Hi/- | Lg/- | Planned |
| [PLT-51](https://github.com/FilipeOliveira94/plantao/issues/51) | Follow-ups across shifts | clinical-course | planned | - | Hi/- | Lg/- | Planned |
| [PLT-52](https://github.com/FilipeOliveira94/plantao/issues/52) | Referral and bed regulation | clinical-course | planned | - | Hi/- | Md/- | Planned |
| [PLT-53](https://github.com/FilipeOliveira94/plantao/issues/53) | New specialties | case-library | planned | - | Hi/- | Lg/- | Planned |
| [PLT-63](https://github.com/FilipeOliveira94/plantao/issues/63) | Spaced review of missed cases | progression | planned | - | Lo/- | Md/- | Planned |
| [PLT-86](https://github.com/FilipeOliveira94/plantao/issues/86) | Per-case consultation time budgets | shift-time | planned | - | Hi/- | Sm/- | Planned |
| [PLT-107](https://github.com/FilipeOliveira94/plantao/issues/107) | Endless mode with a streak ranking | game-modes | planned | - | Med/- | Md/- | Planned |
| [PLT-111](https://github.com/FilipeOliveira94/plantao/issues/111) | Unrelated complaints that mislead (red herrings) | case-library | planned | - | Hi/- | Md/- | Planned |
| [PLT-113](https://github.com/FilipeOliveira94/plantao/issues/113) | Feature requests and case reports through a site form | community | planned | - | Hi/- | Md/- | Planned |
| [PLT-120](https://github.com/FilipeOliveira94/plantao/issues/120) | Comments on every option | answers | planned | - | Hi/- | Md/- | Planned |
| [PLT-129](https://github.com/FilipeOliveira94/plantao/issues/129) | Lay mode for non-physicians (idea, blocked on legal clearance) | game-modes | planned | - | Hi/- | Lg/- | Planned |
| [PLT-165](https://github.com/FilipeOliveira94/plantao/issues/165) | Patient death from bad management or long waits | clinical-course | planned | - | Hi/- | Lg/- | Planned |
| [PLT-181](https://github.com/FilipeOliveira94/plantao/issues/181) | Physician review of every case (v1.0 gate) | case-library | planned | - | Hi/- | Lg/- | Planned |
| [PLT-228](https://github.com/FilipeOliveira94/plantao/issues/228) | Units with distinct case mixes | case-library | planned | - | Hi/- | Lg/- | Planned |
| [PLT-230](https://github.com/FilipeOliveira94/plantao/issues/230) | New specialty unlocked on the career ladder | progression | planned | - | Hi/- | Lg/- | Planned |

### Infrastructure

| ID | Title | Epic | Type | Milestone | Expected/Seen Risk | Expected/Seen Size | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [PLT-43](https://github.com/FilipeOliveira94/plantao/issues/43) | Hosting and deploy | release | infrastructure | - | Hi/- | Md/- | Planned |

### Fixes

| ID | Title | Epic | Type | Milestone | Expected/Seen Risk | Expected/Seen Size | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [PLT-237](https://github.com/FilipeOliveira94/plantao/issues/237) | E2E screenshot run clicks the locked PICU unit | release | fix | - | Lo/- | Sm/- | Planned |

### Maintenance

| ID | Title | Epic | Type | Milestone | Expected/Seen Risk | Expected/Seen Size | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [PLT-215](https://github.com/FilipeOliveira94/plantao/issues/215) | Apply open change-ledger lessons (L86, L92, L93, L107, L114, L124, L139) | release | maintenance | - | Hi/- | Sm/- | Planned |
| [PLT-224](https://github.com/FilipeOliveira94/plantao/issues/224) | Validate enforces the requires and unnecessary-test checklist items | case-library | maintenance | - | Hi/- | Md/- | Planned |

### Research

| ID | Title | Epic | Type | Milestone | Expected/Seen Risk | Expected/Seen Size | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [PLT-42](https://github.com/FilipeOliveira94/plantao/issues/42) | ADR: backend and privacy | player-data | research | - | Hi/- | Sm/- | Planned |
| [PLT-112](https://github.com/FilipeOliveira94/plantao/issues/112) | AI-driven live consultation (idea, long-term) | game-modes | research | - | Hi/- | Lg/- | Planned |
| [PLT-123](https://github.com/FilipeOliveira94/plantao/issues/123) | Age rating (classificação indicativa) for the web build | release | research | - | Hi/- | Sm/- | Planned |
| [PLT-180](https://github.com/FilipeOliveira94/plantao/issues/180) | Lawyer review before v1.0 | release | research | - | Hi/- | Sm/- | Planned |

## Delivered

One table per closed milestone, newest first.

### [v0.2.1 Playable on phones, with rewards and lives](https://github.com/FilipeOliveira94/plantao/milestone/2)

Value: the game plays well on a phone, rewards right answers, gives each shift Splins to lose, keeps a shift history and shows what is new.

| ID | Title | Epic | Type | Milestone | Expected/Seen Risk | Expected/Seen Size | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [PLT-146](https://github.com/FilipeOliveira94/plantao/issues/146) | Instant reward on a right answer | progression | user-requested | v0.2.1 Playable on phones, with rewards and lives | Lo/Lo | Md/Sm | Delivered |
| [PLT-147](https://github.com/FilipeOliveira94/plantao/issues/147) | Phone playtest fixes | presentation | fix | v0.2.1 Playable on phones, with rewards and lives | Lo/Lo | Md/Md | Delivered |
| [PLT-149](https://github.com/FilipeOliveira94/plantao/issues/149) | Shift history | progression | user-requested | v0.2.1 Playable on phones, with rewards and lives | Med/Med | Md/Md | Delivered |
| [PLT-164](https://github.com/FilipeOliveira94/plantao/issues/164) | Splins, lives per shift and the coordinator's walk-out | progression | planned | v0.2.1 Playable on phones, with rewards and lives | Med/Med | Md/Md | Delivered |
| [PLT-169](https://github.com/FilipeOliveira94/plantao/issues/169) | The latest answer where the player is looking | presentation | fix | v0.2.1 Playable on phones, with rewards and lives | Lo/Lo | Sm/Sm | Delivered |
| [PLT-170](https://github.com/FilipeOliveira94/plantao/issues/170) | Scroll to the start button on desktop too | presentation | fix | v0.2.1 Playable on phones, with rewards and lives | Lo/Lo | Sm/Sm | Delivered |
| [PLT-171](https://github.com/FilipeOliveira94/plantao/issues/171) | In-game intro trailer, ending on CPR | presentation | user-requested | v0.2.1 Playable on phones, with rewards and lives | Med/Med | Md/Md | Delivered |
| [PLT-174](https://github.com/FilipeOliveira94/plantao/issues/174) | Changelog and visible version | release | infrastructure | v0.2.1 Playable on phones, with rewards and lives | Med/Med | Md/Md | Delivered |
| [PLT-176](https://github.com/FilipeOliveira94/plantao/issues/176) | No sound on iPhone | presentation | fix | v0.2.1 Playable on phones, with rewards and lives | Lo/Lo | Sm/Sm | Delivered |
| [PLT-177](https://github.com/FilipeOliveira94/plantao/issues/177) | Blue text on iPhone | presentation | fix | v0.2.1 Playable on phones, with rewards and lives | Lo/Lo | Sm/Sm | Delivered |
| [PLT-178](https://github.com/FilipeOliveira94/plantao/issues/178) | "Expandir ficha" reads as a tap, and a swipe works too | presentation | fix | v0.2.1 Playable on phones, with rewards and lives | Lo/Lo | Sm/Sm | Delivered |
| [PLT-191](https://github.com/FilipeOliveira94/plantao/issues/191) | Five patients per shift, Splins at 60%, and a clearer Splin on the report | progression | fix | v0.2.1 Playable on phones, with rewards and lives | Lo/Lo | Sm/Sm | Delivered |

### [v0.2.0 Fair scores and a clearer shift screen](https://github.com/FilipeOliveira94/plantao/milestone/1)

Value: scores and badges reflect mistakes, the shift screen explains itself, a reload resumes the shift, and production changes only on a release.

| ID | Title | Epic | Type | Milestone | Expected/Seen Risk | Expected/Seen Size | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [PLT-74](https://github.com/FilipeOliveira94/plantao/issues/74) | Career ladder from Acadêmico to Professor | progression | user-requested | v0.2.0 Fair scores and a clearer shift screen | Lo/Med | Sm/Sm | Delivered |
| [PLT-83](https://github.com/FilipeOliveira94/plantao/issues/83) | Resume a shift in progress | player-data | planned | v0.2.0 Fair scores and a clearer shift screen | Med/Med | Md/Md | Delivered |
| [PLT-139](https://github.com/FilipeOliveira94/plantao/issues/139) | Separate dev and production deploys | release | infrastructure | v0.2.0 Fair scores and a clearer shift screen | Hi/Hi | Md/Md | Delivered |
| [PLT-141](https://github.com/FilipeOliveira94/plantao/issues/141) | Scores and achievements that reflect mistakes | progression | user-requested | v0.2.0 Fair scores and a clearer shift screen | Med/Med | Md/Sm | Delivered |
| [PLT-142](https://github.com/FilipeOliveira94/plantao/issues/142) | Tutorial text and skip button fixes | presentation | fix | v0.2.0 Fair scores and a clearer shift screen | Lo/Lo | Sm/Sm | Delivered |
| [PLT-143](https://github.com/FilipeOliveira94/plantao/issues/143) | Chart tab fixes: decision button, scroll, expand all | presentation | fix | v0.2.0 Fair scores and a clearer shift screen | Lo/Lo | Sm/Sm | Delivered |
| [PLT-144](https://github.com/FilipeOliveira94/plantao/issues/144) | Clock front and center, pause stops music | shift-time | user-requested | v0.2.0 Fair scores and a clearer shift screen | Lo/Lo | Sm/Sm | Delivered |
| [PLT-145](https://github.com/FilipeOliveira94/plantao/issues/145) | Companions drawn as who they are | presentation | fix | v0.2.0 Fair scores and a clearer shift screen | Lo/Lo | Sm/Sm | Delivered |
| [PLT-157](https://github.com/FilipeOliveira94/plantao/issues/157) | E2E: seed the shifts the hotspot and deterioration checks start | release | fix | v0.2.0 Fair scores and a clearer shift screen | Lo/- | Sm/- | Delivered |
| [PLT-158](https://github.com/FilipeOliveira94/plantao/issues/158) | Medical content: check a source's edition against the citation | case-library | maintenance | v0.2.0 Fair scores and a clearer shift screen | Hi/- | Sm/- | Delivered |
| [PLT-168](https://github.com/FilipeOliveira94/plantao/issues/168) | Release schedules: milestones and a release-ready notice | release | infrastructure | v0.2.0 Fair scores and a clearer shift screen | Med/Med | Md/Md | Delivered |

### [v0.1.0 First playable shift online](https://github.com/FilipeOliveira94/plantao/milestone/13)

Value: physicians and friends can play a full timed shift in the browser: a triage queue, 23 referenced cases, a working hypothesis, a career ladder and a guided first shift.

| ID | Title | Epic | Type | Milestone | Expected/Seen Risk | Expected/Seen Size | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [PLT-8](https://github.com/FilipeOliveira94/plantao/issues/8) | CI on every PR | release | infrastructure | v0.1.0 First playable shift online | Med/Med | Md/Md | Delivered |
| [PLT-9](https://github.com/FilipeOliveira94/plantao/issues/9) | Sync `AGENTS.md` with reality | release | maintenance | v0.1.0 First playable shift online | Lo/Lo | Sm/Sm | Delivered |
| [PLT-10](https://github.com/FilipeOliveira94/plantao/issues/10) | Shuffle answer options | answers | user-requested | v0.1.0 First playable shift online | Lo/Lo | Sm/Sm | Delivered |
| [PLT-11](https://github.com/FilipeOliveira94/plantao/issues/11) | Rebalance distractors in the 23 cases | answers | user-requested | v0.1.0 First playable shift online | Hi/Hi | Md/Md | Delivered |
| [PLT-12](https://github.com/FilipeOliveira94/plantao/issues/12) | The shift has an end | shift-time | user-requested | v0.1.0 First playable shift online | Med/Med | Md/Md | Delivered |
| [PLT-13](https://github.com/FilipeOliveira94/plantao/issues/13) | Consultation time budget | shift-time | user-requested | v0.1.0 First playable shift online | Med/Med | Md/Md | Delivered |
| [PLT-14](https://github.com/FilipeOliveira94/plantao/issues/14) | Waiting has non-clinical consequences | shift-time | user-requested | v0.1.0 First playable shift online | Med/Med | Md/Sm | Delivered |
| [PLT-15](https://github.com/FilipeOliveira94/plantao/issues/15) | Patients deteriorate while waiting | clinical-course | planned | v0.1.0 First playable shift online | Hi/Hi | Lg/Lg | Delivered |
| [PLT-16](https://github.com/FilipeOliveira94/plantao/issues/16) | Commit to a hypothesis before lab and imaging | answers | planned | v0.1.0 First playable shift online | Med/Med | Md/Md | Delivered |
| [PLT-17](https://github.com/FilipeOliveira94/plantao/issues/17) | Random events that change the shift | shift-time | user-requested | v0.1.0 First playable shift online | Med/Med | Sm/Md | Delivered |
| [PLT-18](https://github.com/FilipeOliveira94/plantao/issues/18) | Always show the next step | presentation | planned | v0.1.0 First playable shift online | Lo/Lo | Md/Md | Delivered |
| [PLT-19](https://github.com/FilipeOliveira94/plantao/issues/19) | Time on screen | shift-time | user-requested | v0.1.0 First playable shift online | Lo/Lo | Md/Md | Delivered |
| [PLT-20](https://github.com/FilipeOliveira94/plantao/issues/20) | Time breakdown in feedback | shift-time | user-requested | v0.1.0 First playable shift online | Lo/Lo | Sm/Sm | Delivered |
| [PLT-21](https://github.com/FilipeOliveira94/plantao/issues/21) | Guided first shift | presentation | planned | v0.1.0 First playable shift online | Lo/Lo | Md/Md | Delivered |
| [PLT-22](https://github.com/FilipeOliveira94/plantao/issues/22) | Test menu by category | presentation | user-requested | v0.1.0 First playable shift online | Lo/Lo | Sm/Sm | Delivered |
| [PLT-23](https://github.com/FilipeOliveira94/plantao/issues/23) | Tabs with color, icon and state | presentation | planned | v0.1.0 First playable shift online | Lo/Lo | Sm/Sm | Delivered |
| [PLT-24](https://github.com/FilipeOliveira94/plantao/issues/24) | Dialogue on the stage | presentation | user-requested | v0.1.0 First playable shift online | Lo/Lo | Md/Md | Delivered |
| [PLT-25](https://github.com/FilipeOliveira94/plantao/issues/25) | The scene is part of the game | presentation | user-requested | v0.1.0 First playable shift online | Lo/Lo | Lg/Md | Delivered |
| [PLT-26](https://github.com/FilipeOliveira94/plantao/issues/26) | Visual refresh | presentation | planned | v0.1.0 First playable shift online | Lo/Lo | Md/Md | Delivered |
| [PLT-27](https://github.com/FilipeOliveira94/plantao/issues/27) | Phone and tablet layout | presentation | planned | v0.1.0 First playable shift online | Lo/Lo | Md/Md | Delivered |
| [PLT-28](https://github.com/FilipeOliveira94/plantao/issues/28) | Accessibility | presentation | planned | v0.1.0 First playable shift online | Lo/Lo | Md/Md | Delivered |
| [PLT-29](https://github.com/FilipeOliveira94/plantao/issues/29) | Safer local save | player-data | user-requested | v0.1.0 First playable shift online | Med/Med | Md/Md | Delivered |
| [PLT-30](https://github.com/FilipeOliveira94/plantao/issues/30) | Career screen | progression | user-requested | v0.1.0 First playable shift online | Lo/Lo | Md/Sm | Delivered |
| [PLT-36](https://github.com/FilipeOliveira94/plantao/issues/36) | Report a problem with a case | community | planned | v0.1.0 First playable shift online | Lo/Lo | Sm/Sm | Delivered |
| [PLT-37](https://github.com/FilipeOliveira94/plantao/issues/37) | Art direction and asset sources | presentation | maintenance | v0.1.0 First playable shift online | Lo/Lo | Sm/Sm | Delivered |
| [PLT-41](https://github.com/FilipeOliveira94/plantao/issues/41) | Background music per unit | presentation | planned | v0.1.0 First playable shift online | Lo/Lo | Sm/Sm | Delivered |
| [PLT-47](https://github.com/FilipeOliveira94/plantao/issues/47) | Validator rule for option balance | answers | user-requested | v0.1.0 First playable shift online | Lo/Lo | Sm/Sm | Delivered |
| [PLT-72](https://github.com/FilipeOliveira94/plantao/issues/72) | Plausible and clearly wrong distractors | answers | user-requested | v0.1.0 First playable shift online | Hi/Hi | Md/Md | Delivered |
| [PLT-73](https://github.com/FilipeOliveira94/plantao/issues/73) | New patients arrive as a popup | shift-time | user-requested | v0.1.0 First playable shift online | Lo/Lo | Sm/Sm | Delivered |
| [PLT-75](https://github.com/FilipeOliveira94/plantao/issues/75) | Fictional unit names | presentation | user-requested | v0.1.0 First playable shift online | Lo/Lo | Sm/Sm | Delivered |
| [PLT-94](https://github.com/FilipeOliveira94/plantao/issues/94) | Real-time shift clock | shift-time | planned | v0.1.0 First playable shift online | Med/Med | Md/Md | Delivered |
| [PLT-95](https://github.com/FilipeOliveira94/plantao/issues/95) | Time-critical windows in clock time | shift-time | planned | v0.1.0 First playable shift online | Hi/Hi | Sm/Sm | Delivered |
| [PLT-96](https://github.com/FilipeOliveira94/plantao/issues/96) | Waiting-time penalty compares internal minutes with shown Manchester targets | shift-time | fix | v0.1.0 First playable shift online | Med/Med | Sm/Sm | Delivered |
| [PLT-105](https://github.com/FilipeOliveira94/plantao/issues/105) | Brazilian law and regulations review before going public | release | research | v0.1.0 First playable shift online | Hi/Hi | Md/Md | Delivered |
| [PLT-106](https://github.com/FilipeOliveira94/plantao/issues/106) | Host the MVP on GitHub Pages | release | visibility | v0.1.0 First playable shift online | Hi/Hi | Md/Md | Delivered |
| [PLT-122](https://github.com/FilipeOliveira94/plantao/issues/122) | Content rules from the legal review | case-library | maintenance | v0.1.0 First playable shift online | Hi/Hi | Sm/Sm | Delivered |
| [PLT-126](https://github.com/FilipeOliveira94/plantao/issues/126) | Option kind as the only record of the answer | answers | maintenance | v0.1.0 First playable shift online | Hi/Med | Md/Md | Delivered |
