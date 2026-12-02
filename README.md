# 🩺 Plantão

A browser game for physicians. You take shifts at primary care clinics (UBS), urgent care centers (UPA), hospitals and pediatric ICUs across Brazil. Patients arrive with a triage note and tell their story the way real patients do: they forget drug names, downplay pain, or the grandmother does all the talking. You decide what to ask, examine and order, then commit to a diagnosis and a plan, and call the next patient.

The game text is in **Brazilian Portuguese** on purpose: the target audience is physicians working in Brazil's public health system (SUS). Code, docs and commits are in English.

![Encounter at a primary care clinic](docs/screenshot.png)

> **Source-available, view-only.** Copying, modifying, redistributing and commercial use are not allowed. See [LICENSE](LICENSE).

## What's in the game

The current release is v0.2.1; what is live and what comes next are in [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md), and each release's changes in [CHANGELOG.md](CHANGELOG.md).


- **3 specialties:** internal medicine, general pediatrics and pediatric ICU.
- **5 units:** UBS (Recife/PE), UPA 24h (Belém/PA), general hospital (Belo Horizonte/MG), children's hospital (Curitiba/PR) and PICU (Porto Alegre/RS). Each unit only offers the tests it would realistically have. At a UBS, for example, lab results only come back at the follow-up visit.
- **23 clinical cases** based on published guidelines (Brazilian Ministry of Health, SBP, SBC, SBPT, SBD, GINA, ISPAD, Surviving Sepsis Campaign, AES/ILAE and others). Every case lists its references.
- **Shift simulation:** five patients per shift, Manchester triage priorities, staggered arrivals and a game clock. Lab and imaging tests take time, so the patient goes to the waiting room and comes back when results are ready. Random events happen too (lab analyzer down, no beds available).
- **Continuity of care:** follow-up visits with tests the patient brings, specialist counter-referral letters and handoff notes from the previous doctor.
- **Scoring and rewards:** stars per encounter, XP, 10 levels (from medical student to professor), 11 achievements and unlockable units. Penalties for unnecessary tests (Choosing Wisely), waits beyond the triage target, missed time-critical windows and harmful management.
- **Working hypothesis:** before the first lab or imaging test, you record a working diagnosis from the case's options (bedside tests don't need one). Feedback compares it with the final diagnosis, and a right one adds 20% of the diagnosis points. Once tests are out, the screen says when the patient comes back, so you can see the next patient meanwhile. Finishing an encounter asks for confirmation and cannot be undone.
- **Splins:** each shift's lives. A wrong diagnosis or management costs one, a right case gives one back, and when they run out the coordinator takes over the shift.
- **Guided first shift:** a fresh save offers a short tutorial: one easy case with a prompt for each step, the shift clock held while you read. It can be skipped, and replayed from the menu (🧭 Tutorial). The first finished run pays the case's XP; replays pay nothing.
- **Resume a shift:** a shift in progress is saved in the browser as you play. After a reload or a closed tab, the menu offers to resume it where the clock stopped, or to discard it.
- **Shift history:** the last 50 finished shifts, an opening trailer, and a "Novidades" screen with what changed in each version.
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

The site has two builds, published together by `.github/workflows/pages.yml` (PLT-139):

| Build | Path | Built from | Changes when |
| --- | --- | --- | --- |
| Production | `/plantao/` | the highest `vX.Y.Z` tag on `main` | Filipe pushes a release tag |
| Dev | `/plantao/dev/` | `main` | a PR merges |

- The workflow runs on a push to `main`, a push of a `v*` tag, and a manual run on `main`. Each run builds both halves into one Pages artifact. A merge rebuilds production from the same tag, so its files stay the same: the job summary shows a digest of the production files, which only a new release changes.
- Production is built and tested by the release's own tree (`git worktree` of the tag). A tag that is not on `main`, or is not `vX.Y.Z`, is never deployed, and a pushed one fails the run.
- Each build shows its version (PLT-174). `tools/build-site.mjs` stamps `src/build-info.js`: production records the highest `vX.Y.Z` tag at the HEAD of the tree it is built from (the tag's own worktree), shown on the home screen and in "Sobre o jogo"; a local run, with no tag, shows the newest entry of `src/data/changelog.js`.
- Dev shows a `dev · <commit>, depois da vX.Y.Z` badge on every screen, naming the highest release merged into `main`. Both builds share the `filipeoliveira94.github.io` origin, so dev keeps its progress under its own save key (`plantao.dev.save.v1`); production keeps `plantao.save.v1`. Both carry the same `noindex`, disclaimer and privacy note.
- Before uploading, the run validates the cases, runs the unit tests, and plays each staged folder end to end at its published path (`E2E_SITE_DIR`, `E2E_PATH` and `E2E_CHANNEL` in `tools/e2e.mjs`). `tools/build-site.mjs` stages only `index.html`, `styles.css` and the JavaScript under `src/`, and fails on a reference outside that set or a root-absolute path. After the deploy, `tools/smoke-pages.mjs` checks that the live site is this run's deploy: `/plantao/dev/deploy-run.txt` names the run, production's `src/build-info.js` names the release tag, dev's names the commit and that tag as its base, and both pages answer with `noindex`, their script and stylesheet. It reads past the Pages cache (a query per request and `no-cache`) and retries for up to 5 minutes; a deploy that leaves the old files live fails the run. A release built before PLT-174 records no version, so for one the check skips only the production version.
- Pages names a deployment by its commit, and a run for the commit that is already live publishes nothing (PLT-197). Merges deploy merge commits, so a release goes on the release PR's own commit, which `main` never deploys ("Cut a release"). A tag run on the live commit fails at once with that advice. Dev deploys on every merge, the release PR's merge included.
- There are no per-PR preview builds; PLT-43 brings them with the move to Cloudflare.

### Release schedule

Each planned release is a GitHub milestone titled `vX.Y.Z <value delivered>`, for example `v0.3.0 Keep the player`, listed in [docs/ROADMAP.md](docs/ROADMAP.md); when the two disagree, the milestone wins (PLT-168). The version at the start of the title is the release tag. When the last open issue of a milestone closes, or leaves the milestone, `.github/workflows/release-ready.yml` opens a "Release vX.Y.Z ready" issue with the release's issues and the tag commands below. The workflow never tags or deploys.

It skips a milestone whose title does not start with `vX.Y.Z`, is closed, still has open issues, already has its tag, or already had a notice. The notice has the `release` label and no milestone. To check a milestone by hand: Actions → Release ready → Run workflow, or locally, read-only:

```bash
node tools/release-ready.mjs --milestone "v0.3.0 Keep the player" --dry-run   # uses gh auth token
```

### Cut a release

Each release has an entry in `src/data/changelog.js` (PLT-174): version, date and short pt-BR notes for players, grouped as Novidades, Correções and Casos. The game lists them in "Novidades" and marks the button "novo" once after an update. `CHANGELOG.md` holds the same releases in English and is written by hand; it is not generated from the pt-BR notes. The "Release vX.Y.Z ready" notice carries a draft of both entries, built from the milestone's issue titles.

Before tagging, in one PR:

1. Add the entry at the top of `CHANGELOG` in `src/data/changelog.js`, rewriting the draft's titles as player notes.
2. Add the release at the top of `CHANGELOG.md`, rewriting the draft's titles as short English notes.
3. Set `"version"` in `package.json` to the release (without the `v`). The unit tests fail when the newest changelog entry is lower than `package.json`, or when `CHANGELOG.md` lacks a `## vX.Y.Z (date)` heading for an entry of `src/data/changelog.js`.

Update the release branch with `main` (GitHub's "Update branch") so it holds everything merged so far, then merge it. Only Filipe pushes release tags. Tag the release PR's own commit, the merge's second parent, not the merge itself: the merge to `main` already deployed the merge commit, and Pages publishes nothing for the commit that is live.

```bash
git fetch origin
git log -1 --format='%s' origin/main            # "Merge pull request #… from …/release/v0.2.0"
git diff --quiet origin/main^2 origin/main && echo "same tree as main"
git tag -a v0.2.0 origin/main^2 -m "v0.2.0"
git push origin v0.2.0
```

The tag push runs the workflow, which publishes the tag at `/plantao/` and main again at `/plantao/dev/`. A tag on the commit already live fails before the build; the smoke check fails if production does not name the tag. Then close the release's milestone and its notice. A GitHub release can then be written on that tag for the notes; the tag is what deploys. A release must be a commit that includes PLT-139: an older tree fails the run because its tests cannot check a staged site. Until the first tag exists, every Pages run fails with "No release tag on main yet" and nothing is published, dev included; the first tag, `v0.1.0`, goes on PLT-139's merge commit.

### Roll back

Tag the last good commit with a higher version and push it. Production is always the highest version on `main`, so a lower tag would change nothing:

```bash
git tag -a v0.2.1 'v0.1.0^{commit}' -m "v0.2.1: roll back to v0.1.0"
git push origin v0.2.1
```

If a milestone already holds the rollback's version, rename that milestone to the next free version. A tag run uses the `pages.yml` of the tagged commit, so a rollback tag runs that older workflow. The next merge to `main` rebuilds production from the same tag with the current workflow.

Tags are never deleted or moved, so the history of what was live stays readable. Runs never overlap; when several wait, GitHub may drop all but the newest. Every run picks the highest tag again, so production ends up right either way.

### Repository settings it relies on

- Settings → Pages: source "GitHub Actions".
- Settings → Environments → `github-pages`: deployment branches and tags limited to the branch `main` and the tag pattern `v*`.
- Settings → Rules → Rulesets: a tag ruleset on `v*` that restricts creation, updates and deletions, with only Filipe allowed to bypass it. This is what keeps production safe: a tag run uses the workflow file of the tagged commit, so the workflow's own "tag is on `main`" check cannot stop a tag that someone else pushes on an unreviewed commit.
- The protected `main` branch: changes go through a PR with CI passing, no force-push.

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
  game/shift-save.js    # a shift in progress as a snapshot in the save, and its restore
  game/tutorial.js      # guided first shift: its case and the prompt for each next step
  render/iso.js         # low-poly isometric renderer
  audio/sfx.js          # synthesized sounds
  ui/dom.js             # DOM helpers
tools/                  # case validator, unit and E2E tests, site staging for GitHub Pages
docs/MEDICAL-CONTENT.md # schema and rules for writing cases
docs/REVIEW-STATUS.md   # physician review status of each case
docs/REFERENCES.md      # references used by each case (generated; linked from the game menu)
docs/ROADMAP.md         # every issue's epic, type, milestone and ratings, by milestone
docs/PROJECT_STATUS.md  # current state: live release, open milestones, health, known limits
docs/epics/             # one doc per epic: decisions, reports, feedback, risks
docs/history/           # frozen records: the phase roadmap and the epics migration
AGENTS.md               # guide for coding agents
```

## Disclaimer

Educational game. Cases are fictional and do not replace clinical judgment, local protocols or up-to-date guidelines.

The cases were generated by AI from published guidelines and articles, listed per case in [docs/REFERENCES.md](docs/REFERENCES.md). They have not yet been reviewed by a physician. That review is required before v1.0; see [docs/REVIEW-STATUS.md](docs/REVIEW-STATUS.md).
