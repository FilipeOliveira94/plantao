# Release

Epic issue: [PLT-213](https://github.com/FilipeOliveira94/plantao/issues/213) · Slug: `release`
Its issues are the epic issue's sub-issues on GitHub; this doc does not list them.

## Definition

Getting a build to players safely: CI, deploys, versions, release notes and the legal clearance each release scope needs.

## Decisions

- 2026-11-26: The static MVP is hosted on GitHub Pages, after a legal review; Cloudflare Pages comes with the backend (PLT-105, PLT-106, PLT-43; [old roadmap, Decisions](../history/ROADMAP-phases.md)).
- 2026-11-28: The first release is private: the link is shared with friends, not advertised, and the page is `noindex`. A public release or advertising waits for the age rating (PLT-123) and the lawyer items in `docs/LEGAL-REVIEW.md` ([#106 comments](https://github.com/FilipeOliveira94/plantao/issues/106), [#123 comment](https://github.com/FilipeOliveira94/plantao/issues/123)).
- 2026-11-29: Production changes only on a release tag; `main` deploys under `/dev/` on every merge (PLT-139).
- 2026-11-29: Each release is a milestone; when its last issue closes, `release-ready.yml` opens a "Release vX.Y.Z ready" issue and Filipe tags it (PLT-168).
- 2026-11-30: v1.0 gate: the age rating (PLT-123), the lawyer's view on the ⚖ items of `docs/LEGAL-REVIEW.md` (PLT-180) and the physician review of every case (PLT-181). These are not in a milestone yet; the first v1.0 milestone takes them. Everything comes before v1.0 except endless mode, AI-generated cases, new specialties, cardiac arrest, intercurrences, per-case times, the AI live consultation and lay mode (Filipe's rule, [old roadmap, Releases](../history/ROADMAP-phases.md)).
- 2026-12-01: A release tag goes on the release PR's own commit (`origin/main^2`), since Pages publishes nothing for the commit already live (PLT-197, PR #202).
- 2026-12-01: CI skips the heavy jobs on docs-only PRs, at job level; `changes` is a required check (PLT-200, PR #201).
- 2026-12-02: `CHANGELOG.md` is written by hand in English; `src/data/changelog.js` keeps the pt-BR "Novidades" notes. Milestones are named `vX.Y.Z <value delivered>` (PR #203, epics migration).

## Reports

- 2026-12-01: after PR #202, v0.2.1 went live for the first time: production `src/build-info.js` names `v0.2.1`, dev names its commit with base v0.2.1 ([#197 comment](https://github.com/FilipeOliveira94/plantao/issues/197)). Still to verify: the next release tag on `origin/main^2`.

## User feedback

- 2026-11-27: a review of Brazilian law and regulations before the MVP goes live (PLT-105); hosting on GitHub Pages soon (PLT-106).
- 2026-11-29: dev and prod deploys, so production does not change until the next release (PLT-139).
- 2026-11-30: age rating, lawyer and physician checks in v1.0 (PLT-123, PLT-180, PLT-181).

## Contributing factors

- GitHub Pages and its settings: the `github-pages` environment, the `v*` tag ruleset, the protected `main` (README, "Repository settings it relies on").
- Physician review capacity gates v1.0 ([case-library](case-library.md)).

## Limitations

- No per-PR preview builds; they come with the move to Cloudflare (PLT-43).
- The README carries no link to the game until the public release (`tools/test-site.mjs`).

## Risks

- A deploy that publishes the wrong build, or none (`hi:deploy`).
- A disclaimer that drifts from `docs/LEGAL-REVIEW.md`, or a release beyond its legal scope (`hi:legal`).
- A change to `AGENTS.md`, `.claude/` or the required checks in `ci.yml` (`hi:agent-ci`).
