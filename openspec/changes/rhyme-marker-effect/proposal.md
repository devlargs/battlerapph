# Proposal

## Why

In watch mode the rhyme highlights look the same before, while and after a line is rapped, so they do not help a visitor hear the rhymes as they land. A highlight that is drawn like a marker while the line is said does.

## What Changes

- In synced view, each rhyme highlight of the line being said fills from left to right, in order, and stays filled once the line has passed.
- Lines not said yet, and plain view, keep today's light highlight.
- When each rhyme is filled is estimated from the line's time and the next line's. Word times are not stored, so it is close, not exact.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-watch-mode`: rhyme highlights follow playback in synced view.

## Impact

- `apps/web`: the watch sidebar's rhyme text, line row and styles, a small timing helper with tests, and the changelog.
- No database, admin or mobile app change, and no new dependency. The battle page and its server HTML do not change.
