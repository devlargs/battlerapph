# Proposal

## Why

The titles of the emcees and events lists name FlipTop only, while the archive holds other leagues too, such as Motus.

## What Changes

- `/emcees`: "Battle Rap Emcees | FlipTop, Motus & More: Records & Lyrics"
- `/emcees?letter=s`: "Battle Rap Emcees Starting With S | FlipTop & More"
- `/events`: "Battle Rap Events | FlipTop, Motus & More: Line-ups & Results"
- `/events?year=2019`: "2019 Battle Rap Events | FlipTop & More: Line-ups & Results"
- "FlipTop" stays in each title because people search for it. "Lyrics" leaves the events titles to keep them near 60 characters; it stays in their descriptions.
- Out of scope: descriptions, which already cover all of Philippine battle rap, and titles of pages about FlipTop itself.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `seo-and-sitemap`: the emcees and events list titles name more leagues than FlipTop

## Impact

- `apps/web`: `lib/seo/page-snippets.ts` and its tests, `CHANGELOG.md`
- No migration, dependency or environment variable
