# Project status

Current state only; no history (that is in PRs, release notes and `docs/history/`). Updated by the PR that changes the state.

## Now

- **Open milestones:** [v0.4.0 A new look and a sense of place](https://github.com/FilipeOliveira94/plantao/milestone/4) (current), [v0.5.0 Varied cases](https://github.com/FilipeOliveira94/plantao/milestone/5). The issues and their ratings are in [ROADMAP.md](ROADMAP.md).
- **Live:** v0.2.1 (v0.3.0 goes live when Filipe tags it) on GitHub Pages as a private release (link shared with friends, not advertised, `noindex`); `main` under `/dev/`, rebuilt on every merge (README, "Deploy").
- **In progress:** none.

## What the game has

35 cases (12 internal medicine, 12 pediatrics, 11 PICU), 12 units unlocked along the career, a Manchester-ordered queue on a fictitious 12-hour shift clock, tests that take time, random events, follow-up visits with counter-referral, a working hypothesis before lab and imaging, patient names drawn per shift, Splins (lives per shift), XP, a 10-title career ladder with repeatable distinctions past the top, difficulty tiers by title, achievements, a daily shift, daily and weekly goals, a case logbook with retry, optional case ratings, a guided first shift, resume after a reload, a history of the last 50 shifts, an intro trailer, the "Novidades" and "Sugestões" screens, save schema v9, an isometric Canvas 2D scene, WebAudio sounds and chiptune music per unit.

## Health

| Area | State | Note |
| --- | --- | --- |
| CI | green | `ci.yml` on `main`; docs-only PRs skip the heavy jobs (`changes` is required) |
| Deploy | on merge and on tag | `pages.yml`: `main` → `/dev/` on every merge; production from the highest `vX.Y.Z` tag, which only Filipe pushes |
| Releases | milestone notice | `release-ready.yml` opens "Release vX.Y.Z ready" when a milestone's last issue closes |
| Medical review | 0 of 35 cases reviewed | `docs/REVIEW-STATUS.md`; v0.x may ship pending cases |
| Legal | private release | the disclaimer in `src/data/about.js` matches `docs/LEGAL-REVIEW.md`; a public release waits for the v1.0 gate items below |

## Rules

- **v1.0 gate:** v1.0 needs the age rating ([PLT-123](https://github.com/FilipeOliveira94/plantao/issues/123)), the lawyer's view on the ⚖ items of `docs/LEGAL-REVIEW.md` ([PLT-180](https://github.com/FilipeOliveira94/plantao/issues/180)) and the physician review of every case ([PLT-181](https://github.com/FilipeOliveira94/plantao/issues/181)). None of them is in a milestone yet; the first v1.0 milestone takes all three. See [the release epic](epics/release.md).

## Waiting on Filipe

- None labelled `needs:filipe`.

## Known limits

- Progress lives in one browser's `localStorage`; no accounts or cloud save ([PLT-45](https://github.com/FilipeOliveira94/plantao/issues/45)).
- No backend, so nothing is shared between players ([PLT-42](https://github.com/FilipeOliveira94/plantao/issues/42)).
- A case ends at the first decision: no stages or consequences yet ([clinical-course](epics/clinical-course.md)).
- No per-PR preview builds ([PLT-43](https://github.com/FilipeOliveira94/plantao/issues/43)).
