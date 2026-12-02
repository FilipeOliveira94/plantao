# Community

Epic issue: [PLT-212](https://github.com/FilipeOliveira94/plantao/issues/212) · Slug: `community`
Its issues are the epic issue's sub-issues on GitHub; this doc does not list them.

## Definition

What players send us or share with each other: case reports, ratings, feature requests, answer stats and leaderboards.

## Decisions

- 2026-11-26: The leaderboard shows on the career screen (PLT-46).
- 2026-11-27: Leaderboard scores are verified on the server. The shift clock runs in real time, and everything in the browser can be edited, so a score computed there cannot be trusted for a ranking; the client sends the daily seed and a log of actions ([#46 comment](https://github.com/FilipeOliveira94/plantao/issues/46)).
- 2026-11-27: Case ratings start local only (PLT-109); sending them to the server is PLT-44. A site form for feature requests and case reports (PLT-113) comes once the backend is live, so players need no GitHub account.

## Reports

None yet.

## User feedback

- 2026-11-27: an optional 1 to 5 star rating of a case on the report screen (PLT-109); a requested-features page (PLT-110).

## Contributing factors

- Everything sent to a server needs the backend and its privacy model ([player-data](player-data.md)).

## Limitations

- Nothing leaves the player's browser today.

## Risks

- Player data and user content on a server (`hi:personal-data`, `hi:legal`: Marco Civil art. 19).
- A ranking that trusts client-side scores.
