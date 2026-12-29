# Proposal

## Why

The row above a battle's lyrics repeats the battle's name, which the page title already shows, and adds a bar count that means little to visitors. It pushes the lyrics down for no benefit.

## What Changes

- The battle page no longer shows the "<A> vs <B> lyrics & verses" title and the "<n> bars" count above the lyrics. The panel starts with the text size control.
- The heading stays in the page, visually hidden, so the "Read the lyrics" link, screen readers and search engines still have it.
- The "Draft" badge moves from the heading to the row with the text size control. Lyrics without timed lines have no such control, so there the badge sits directly above the lyrics.
- Out of scope: the "Transcript" heading of battles without a transcript, and watch mode.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `battle-detail`: the lyrics heading is no longer visible, the bar count is gone, and the "Draft" badge and "Read the lyrics" jump no longer depend on a visible heading

## Impact

- `apps/web`: `BattleLyricsPanel.tsx`, `CHANGELOG.md`
- No migration, dependency or environment variable
