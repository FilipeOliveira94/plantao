# AGENTS.md: guide for coding agents (T3 Code, Claude Code, Codex…)

## Context

"Plantão" is a browser game for physicians. The game text is in Brazilian Portuguese because the audience is doctors working in Brazil's public health system. Everything else (code, comments, docs, commit messages, PR descriptions) is in **English**. Start with `README.md`, `docs/MEDICAL-CONTENT.md`, `docs/PROJECT_STATUS.md` and `docs/ROADMAP.md`.

## Principles

- **Evidence-based medical content.** Don't invent diseases, findings or management. Every case cites references; follow `docs/MEDICAL-CONTENT.md`. When unsure, leave it out and add a `TODO(medical review)`.
- **Physician review gates v1.0, not the MVP.** MVP releases (v0.x) may ship cases pending review; the first final release needs every case reviewed by a physician of its specialty. Add each new case to `docs/REVIEW-STATUS.md` as pending, and never mark one reviewed yourself.
- **Language split:** player-facing strings in pt-BR; identifiers, comments, docs and commits in English.
- **No runtime dependencies** for now: plain ES modules served statically. A move to a bundler or Three.js should happen in a dedicated PR, keeping `src/data` independent from the engine.
- **Layering:** `data/` (pure content, no logic), `game/` (rules, no DOM), `render/` and `audio/` (presentation), `main.js` and `ui/` (screens).
- **Restrictive license:** don't paste third-party code under incompatible licenses. External assets only with a license that allows use (CC0 preferred), recorded in `CREDITS.md`. Style and license rules: `docs/ART-DIRECTION.md`.

## Commands

```bash
python3 -m http.server 8080      # run
npm run validate                 # validate cases (run after every change in src/data)
npm run references               # rebuild docs/REFERENCES.md (validate fails when it is out of date)
npm run test:e2e                 # Playwright: plays every shift
```

## Current state

What the game has, what is live and the open milestones: `docs/PROJECT_STATUS.md`. Published on GitHub Pages as a private release: production from the latest release tag, `main` under `/dev/` (README, "Deploy"); the approved disclaimer lives in `src/data/about.js` and must match `docs/LEGAL-REVIEW.md`. The game shows its version and a "Novidades" screen from `src/data/changelog.js`; `CHANGELOG.md` holds the same releases in English, written by hand, and each release adds both entries and bumps `package.json` before the tag (README, "Cut a release").

## Roadmap

The project follows the epics framework (`~/.agents/claude/frameworks/epics.md`). Each issue is a GitHub issue with ID `PLT-<issue number>`, a sub-issue of one of the 10 epics, and labels for its type, risk, size and Hi area; its scope and acceptance live in the issue body. `docs/ROADMAP.md` lists every issue's attributes by milestone; `docs/epics/<slug>.md` holds each epic's decisions, reports and feedback. Releases are milestones named `vX.Y.Z <value delivered>`, at most 3 open; a new issue joins one only when Filipe picks it, and unscheduled work has no milestone. Order within a milestone: dependencies ("blocked by") first, then issue number. The roadmap rows change at milestone start and end only; other issue PRs leave them alone, and the ledger holds the ratings in between. The phase roadmap (P0 to P7) that this replaced on 2026-12-02 is frozen in `docs/history/ROADMAP-phases.md`; old IDs such as P1-14 are in each issue's "Formerly" comment.

## Planning checks

Lessons from earlier issues. Answer each one that applies in the plan.

- **Planned TODOs:** when the plan lists `TODO(medical review)` markers or other TODOs to add, grep the diff for each one before review.
- **Save fields:** the save normalizer (`normalize` in `src/game/progress.js`) drops unknown keys. After merging `main`, grep for new `state.settings.*` or other save fields and check that `fresh()` and `normalize` know them.
- **Mechanics named by an effect:** when an event or rule names a game mechanic ("procedures that need an infusion pump"), check it against `src/data/catalog.js` while writing the plan.
- **Time and the score:** for every effect that costs time, say how grading treats that time; ask "is this fair to the score?".
- **Locked controls:** a gated control explains why it is locked in visible text, not only in a tooltip; the plan says how.
- **Tagging options:** when the plan tags some options of a list and not others, offer tagging every option as a choice.
- **Ways off the board:** when a change hooks the shift's lifetime (start, pause, end), list in the plan every way the player leaves the board: the top-bar back, the tutorial's back and skip, the summaries, import and reset.
- **Deploy changes no branch can run:** when a deploy change can't be exercised before merge, keep the proven first-party action and change only what is around it; a swap waits for a path that can run first.
- **Lessons by file risk:** a lesson that targets a Hi-risk file ("Hi risk here") goes in a PR rated for that file, or in its own issue; it does not ride along in a lower-rated PR.

## Test checks

Lessons from earlier issues on what a test must prove. Apply each one when writing that kind of check.

- **Visible inside its container:** a check that an element is in view uses `inScrollBox` in `tools/e2e.mjs`, which checks the viewport and every clipping ancestor; `getClientRects` or `isVisible` pass for a tab scrolled out of its row.
- **Does not scroll:** a "does not scroll" check first asserts `canScroll` in `tools/e2e.mjs`, or it passes whatever the code does.
- **New overlay or top-level class:** grep `styles.css` for existing rules on the same class name (`.waiting` once hid the start screen on phones), and run the new screen's E2E at phone size too (the trailer run has a Pixel 7 pass). This is a manual check; no test catches a class clash.
- **Values baked into an artifact:** a value fixed when the artifact is built (the `deploy-run.txt` marker) is read from the build job's output, never recomputed from `github.run_attempt` in a later job; `tools/test-site.mjs` fails when `run_attempt` appears outside the build step.

## PR conventions

- One topic per PR; new cases in separate PRs from engine changes.
- Conventional, English commit messages (`feat:`, `fix:`, `content:`, `docs:`…).
- When a PR adds or changes medical content, list the references used in the PR description.

## Agent workflow

Language, size and risk, review gates and model policy: `~/.agents/claude/workflow.md` (repo `FilipeOliveira94/agent-config`).

- **Profile:** reviewed
- **Language:** English for everything; game content (player-facing strings in `src/data` and the UI) in pt-BR
- **Hi risk here:** `medical-content`: any medical content: adding or changing a case in `src/data` (findings, test results, diagnosis, management, doses, `harmful` flags, references) and the rules in `docs/MEDICAL-CONTENT.md`. `legal`: the disclaimer (`src/data/about.js`, which must match `docs/LEGAL-REVIEW.md`), the age rating and `docs/LEGAL-REVIEW.md`. `deploy`: `pages.yml`, `release-ready.yml`, `tools/build-site.mjs`, `tools/smoke-pages.mjs`, `tools/release-ready.mjs`, release tags and the Pages settings. `personal-data`: player data on a server once the backend exists (the local save stays Med). `agent-ci`: `AGENTS.md`, `CLAUDE.md`, `.claude/`, `ci.yml` and its required checks
- **Extra reviewers:** none
- **Skip review:** none (docs-only changes always skip `code-reviewer`)
- **Model exceptions:** none
- **Framework:** epics
- **ID prefix:** PLT
- **Hi areas:** medical-content, legal, deploy, personal-data, agent-ci
- **Release notes:** src/data/changelog.js, pt-BR
- **Report labels:** release
- **CI docs list:** the default list, except `README.md`, `CHANGELOG.md`, `docs/REFERENCES.md` and `docs/LEGAL-REVIEW.md`, which tests read; a PR that touches any of them runs the full CI (`changes` job in `.github/workflows/ci.yml`).
- **Shared resources:** the E2E server port: `tools/e2e.mjs` serves on `E2E_PORT` (default 8765), so each worktree sets its own, or picks a free one, before `npm run test:e2e`; otherwise another checkout's server answers and the run tests the wrong code. The same goes for the dev server (`python3 -m http.server <port>`): one port per worktree, which also keeps each worktree's save apart, since `localStorage` is per origin.
