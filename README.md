# 🩺 Plantão

A browser game for physicians. You take shifts at primary care clinics (UBS), urgent care centers (UPA), hospitals and pediatric ICUs across Brazil. Patients arrive with a triage note and tell their story the way real patients do: they forget drug names, downplay pain, or the grandmother does all the talking. You decide what to ask, examine and order, then commit to a diagnosis and a plan, and call the next patient.

The game text is in **Brazilian Portuguese** on purpose: the target audience is physicians working in Brazil's public health system (SUS). Code, docs and commits are in English.

![Encounter at a primary care clinic](docs/screenshot.png)

> **Source-available, view-only.** Copying, modifying, redistributing and commercial use are not allowed. See [LICENSE](LICENSE).

## What's in v0.1

- **3 specialties:** internal medicine, general pediatrics and pediatric ICU.
- **5 units:** UBS (Recife/PE), UPA 24h (Belém/PA), general hospital (Belo Horizonte/MG), children's hospital (Curitiba/PR) and PICU (Porto Alegre/RS). Each unit only offers the tests it would realistically have. At a UBS, for example, lab results only come back at the follow-up visit.
- **23 clinical cases** based on published guidelines (Brazilian Ministry of Health, SBP, SBC, SBPT, SBD, GINA, ISPAD, Surviving Sepsis Campaign, AES/ILAE and others). Every case lists its references.
- **Shift simulation:** Manchester triage priorities, staggered arrivals and a game clock. Lab and imaging tests take time, so the patient goes to the waiting room and comes back when results are ready. Random events happen too (lab analyzer down, no beds available).
- **Continuity of care:** follow-up visits with tests the patient brings, specialist counter-referral letters and handoff notes from the previous doctor.
- **Scoring and rewards:** stars per encounter, XP, 8 levels (from intern to head of shift), 11 achievements and unlockable units. Penalties for unnecessary tests (Choosing Wisely), waits beyond the triage target, missed time-critical windows and harmful management.
- **Working hypothesis:** before the first lab or imaging test, you record a working diagnosis from the case's options (bedside tests don't need one). Feedback compares it with the final diagnosis, and a right one adds 20% of the diagnosis points. Once tests are out, the screen says when the patient comes back, so you can see the next patient meanwhile. Finishing an encounter asks for confirmation and cannot be undone.
- **Guided first shift:** a fresh save offers a short tutorial: one easy case with a prompt for each step, the shift clock held while you read. It can be skipped, and replayed from the menu (🧭 Tutorial). The first finished run pays the case's XP; replays pay nothing.
- **Simplified 3D look:** a low-poly isometric scene drawn in code on Canvas 2D, with no external assets.
- **Synthesized sound:** WebAudio only (queue call chime, PICU monitor, right/wrong, achievement).
- No dependencies: HTML, CSS and ES modules.

## Running

```bash
python3 -m http.server 8080   # or any static file server
# open http://localhost:8080
```

ES modules don't load over `file://`, so you need a server.

## Tests

The tests need Node 22 or later. Set up the end-to-end test once with:

```bash
npm ci                            # installs Playwright (dev only; the game has no runtime dependencies)
npx playwright install chromium   # downloads the headless browser (on a fresh Linux box add --with-deps)
```

Then:

```bash
npm run validate   # clinical case integrity checks; also fails if docs/REFERENCES.md is out of date
npm run references # rebuild docs/REFERENCES.md after changing a case's references or diagnosis
npm run test:e2e   # plays every shift in headless Chromium, on the published file set served under /plantao/
```

GitHub Actions runs `npm run validate` and `npm run test:e2e` on every pull request to `main` and every push to `main` (`.github/workflows/ci.yml`). A second check fails any pull request that targets another branch, such as one stacked on another PR, until it is retargeted to `main` (`.github/workflows/pr-target.yml`).

## Deploy

The game is published on GitHub Pages as a private release: the link is shared with friends and colleagues, not posted or advertised, and the page carries `<meta name="robots" content="noindex">` ([docs/LEGAL-REVIEW.md](docs/LEGAL-REVIEW.md), "Release scopes"). This README gets the link at the public release.

- `.github/workflows/pages.yml` deploys only from `main`: on every push to `main` (a merged PR) or a manual run on `main`. There are no preview builds.
- Before uploading, it runs the same checks as CI. `tools/build-site.mjs` then stages the published files into `_site`: `index.html`, `styles.css` and the JavaScript under `src/`, nothing else (no docs, tools or tests). It fails if a page or module refers to a file outside that set or by a root-absolute path, which would break under the `/plantao/` sub-path.
- The E2E test plays that same file set under `/plantao/`. After the deploy, the workflow checks that the page answers and carries `noindex`.
- Repository settings it relies on: Pages source "GitHub Actions" (Settings → Pages), the `github-pages` environment limited to `main` (Settings → Environments), and the protected `main` branch (changes go through a PR with CI passing, no force-push).

## Layout

```
index.html, styles.css
src/
  main.js               # screens: menu, shift, patient chart, feedback
  data/catalog.js       # tests, units, specialties, triage priorities
  data/about.js         # approved disclaimer, privacy note and contact (from docs/LEGAL-REVIEW.md)
  data/cases/*.js       # cases per specialty
  game/encounter.js     # encounter state and scoring
  game/shift.js         # shift: queue, clock, pending tests, random events
  game/progress.js      # XP, levels, achievements, versioned save (localStorage)
  game/tutorial.js      # guided first shift: its case and the prompt for each next step
  render/iso.js         # low-poly isometric renderer
  audio/sfx.js          # synthesized sounds
  ui/dom.js             # DOM helpers
tools/                  # case validator, unit and E2E tests, site staging for GitHub Pages
docs/MEDICAL-CONTENT.md # schema and rules for writing cases
docs/REVIEW-STATUS.md   # physician review status of each case
docs/REFERENCES.md      # references used by each case (generated; linked from the game menu)
docs/ROADMAP.md         # issue backlog with ratings and suggested order
AGENTS.md               # guide for coding agents
```

## Disclaimer

Educational game. Cases are fictional and do not replace clinical judgment, local protocols or up-to-date guidelines.

The cases were generated by AI from published guidelines and articles, listed per case in [docs/REFERENCES.md](docs/REFERENCES.md). They have not yet been reviewed by a physician. That review is required before v1.0; see [docs/REVIEW-STATUS.md](docs/REVIEW-STATUS.md).
