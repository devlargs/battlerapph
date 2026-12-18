# Design

## Context

`battle_emcees.position` comes from the Mongo import and is alphabetical by slug (for example "Zaito/Andy G vs Snob/Maxford" is stored as andy-g, maxford, snob, zaito), so the halves of the list are not teams.

## Goals / Non-Goals

**Goals:** never pair emcees who were not paired; keep 1v1 pages unchanged.

**Non-Goals:** storing team sides, or parsing teams out of the battle name (the names are free text, e.g. "5 on 5 Battle - Calabarzon Division vs Central Luzon Division").

## Decisions

- A single test, "exactly two emcees", decides whether to show a matchup. It follows the battle's emcees, not its format, so a badly saved battle still never shows a wrong pairing.
- Team battles keep every emcee's card (the Emcee cards requirement says each emcee) in a plain grid under "Emcees" instead of dropping the section.
- Community vote and scorecard are hidden rather than adapted. Both are pick-one-of-two widgets, and without sides there is nothing correct to offer.
- Card matchup for more than two emcees joins every alias with " · ". This is shared through `homeEmceeMatchup`, and the event page's local copy follows the same rule.

## Risks / Trade-offs

- [Team battles lose the vote and scorecard] → they were wrong anyway. Bring them back once sides are recorded.
