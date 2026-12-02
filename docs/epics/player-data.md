# Player data

Epic issue: [PLT-211](https://github.com/FilipeOliveira94/plantao/issues/211) · Slug: `player-data`
Its issues are the epic issue's sub-issues on GitHub; this doc does not list them.

## Definition

Where a player's data lives: the local save, its migrations, resume, the backend's privacy model and accounts with cloud sync.

## Decisions

- 2026-11-26: The backend runs on Cloudflare Pages (Pages Functions and a Cloudflare data store); the game itself stays plain static files ([old roadmap, Decisions](../history/ROADMAP-phases.md)). The ADR (PLT-42) records the details.
- 2026-11-28: The ADR covers what the legal review lists for a backend: an LGPD legal basis (art. 7), parental consent for minors (art. 14 §1), small processing agent status and its contact channel (Res. CD/ANPD 2/2022), liability for user content (Marco Civil art. 19), terms of use, a full privacy policy and the ECA Digital re-check. A lawyer reviews it before the backend goes live ([#42 comment](https://github.com/FilipeOliveira94/plantao/issues/42)).

## Reports

- 2026-11-26, first playtest checked against the code: player data lived only in the browser's `localStorage`, was lost when the browser data was cleared, did not follow the player to another device, and a shift in progress was not saved. The save had no schema version (fixed by PLT-29; resume by PLT-83) ([old roadmap](../history/ROADMAP-phases.md)).

## User feedback

- 2026-11-26: "Is player data stored?" (the playtest question above).

## Contributing factors

- Every progression feature adds save fields ([progression](progression.md)); the normalizer in `src/game/progress.js` drops unknown keys.
- Server-side features need the backend: [community](community.md) and the hosting move (PLT-43, [release](release.md)).

## Limitations

- The save is local to one browser (schema v6). Dev and production keep separate save keys (`plantao.dev.save.v1`, `plantao.save.v1`).

## Risks

- Any player data stored on a server (`hi:personal-data`). The local save stays Med.
- A save migration that drops or corrupts a field loses a player's progress.
