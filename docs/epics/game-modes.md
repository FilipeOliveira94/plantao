# Game modes

Epic issue: [PLT-210](https://github.com/FilipeOliveira94/plantao/issues/210) · Slug: `game-modes`
Its issues are the epic issue's sub-issues on GitHub; this doc does not list them.

## Definition

Ways to play outside a unit shift: endless, quick, lay and AI-consultation modes.

## Decisions

- 2026-11-27: Endless mode (PLT-107) and quick mode (PLT-108) use the existing cases, in short versions for quick mode; generated cases (PLT-80) feed them later. The online ranking of streaks stays with the leaderboard (PLT-46) ([old roadmap, Feature requests 2026-11-27](../history/ROADMAP-phases.md)).
- 2026-11-28: Lay mode for non-physicians (PLT-129) is blocked until its legal scope is cleared (`docs/LEGAL-REVIEW.md`).
- 2026-11-30: Endless mode, lay mode and the AI live consultation come after v1.0 (Filipe's release rule, [old roadmap, Releases](../history/ROADMAP-phases.md)).

## Reports

- 2026-11-28, legal review (PR #124): the AI live consultation (PLT-112) falls under Res. CFM 2.454/2026 (art. 13: show the AI system's risk tier) and LGPD art. 33 if player text reaches a foreign LLM API. A lawyer reviews it before it is built ([#112 comment](https://github.com/FilipeOliveira94/plantao/issues/112)).

## User feedback

- 2026-11-27: endless mode, one patient at a time until a wrong diagnosis, timed and untimed, with a ranking of the best streaks (PLT-107); quick mode, a short text with the symptoms and five diagnoses (PLT-108); an AI-driven live consultation (PLT-112).
- 2026-11-28: a lay mode for non-physicians who like games and problem solving (PLT-129).

## Contributing factors

- Every mode draws on the case library ([case-library](case-library.md)) and the scoring ([progression](progression.md)).

## Limitations

- Only unit shifts and the tutorial exist today.

## Risks

- Short or lay versions of cases are medical content (`hi:medical-content`); lay mode and AI consultation are legal questions first (`hi:legal`), and AI consultation sends player text to a third party (`hi:personal-data`).
