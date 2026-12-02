# Presentation

Epic issue: [PLT-209](https://github.com/FilipeOliveira94/plantao/issues/209) · Slug: `presentation`
Its issues are the epic issue's sub-issues on GitHub; this doc does not list them.

## Definition

How the game looks and sounds on every device: screens, scene, places, characters, music and accessibility.

## Decisions

- 2026-11-26: Places get illustrated backdrops in the game's flat style in the scene; stock photos at most on menu cards, with the license in `CREDITS.md` ([old roadmap, Decisions](../history/ROADMAP-phases.md); `docs/ART-DIRECTION.md`).
- 2026-11-26: Fictional unit names in real cities; unit cards show the city, not a neighborhood (PLT-75, PLT-38).
- 2026-11-28: Four unit names that may match real services were renamed before the private release, per the legal review (Código Civil arts. 17 and 52; PR #124, [#75 comment](https://github.com/FilipeOliveira94/plantao/issues/75)).
- 2026-11-29: The new design system (PLT-148) is phone first; the first pass was PLT-26.

## Reports

- 2026-11-26, first playtest checked against the code: tests were hard to find (three groups, up to 14 lab tests in one flat list), and the scene took half the screen as decoration only ([old roadmap](../history/ROADMAP-phases.md)).

## User feedback

- 2026-11-29 playtest: on phones, a unit tap should bring up the start button, the question asked was hidden with the tab expanded, actions hid their cost, the doctor's balloon moved around, and achievements and how-to-play had no way back (PLT-147). A mother showed as a man (PLT-145). Tutorial text and the skip button were unclear (PLT-142). The Exames tab scrolled back up and needed expand all (PLT-143). More color, more life, less flat 2D; on phones the UI was cluttered (PLT-148). A trailer with CPR (PLT-171).
- 2026-11-30 iPhone playtest: no sound (PLT-176), blue text (PLT-177), "Expandir ficha" invited a drag but took only a tap (PLT-178).

## Contributing factors

- Asset licenses and style: `docs/ART-DIRECTION.md` and `CREDITS.md`.
- Place names are a legal question first ([release](release.md), `hi:legal`).

## Limitations

- The scene is drawn in code on Canvas 2D; there is no bundler or Three.js yet, and moving to one is its own PR.

## Risks

- Third-party art or code under an incompatible license.
- A place or unit name that reads as a real service (`hi:legal`).
