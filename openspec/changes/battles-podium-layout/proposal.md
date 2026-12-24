# Proposal

## Why

The top three on the battles page ("Most viewed", page 1, no search) reads as cluttered: the rank number, the view count, the title, the emcees and the league/event line each sit in their own corner, with a large empty gap in the #1 card. The eye has nowhere to land.

## What Changes

- The rank sits on the corner of each top-three thumbnail instead of floating above the title.
- The view count moves from the far-right corner into the details, directly under the title, labelled "views".
- The format, league and event sit together as one quiet line above the title.
- The #1 card's details pack together and sit centred against the thumbnail, with no dead gap.
- The #2 and #3 cards follow the same order (meta line, title, views) at a smaller size.
- No information is added or removed; the rest of the board is unchanged.

## Capabilities

### New Capabilities

### Modified Capabilities
- `battle-browsing`: adds a requirement describing how the top three of the first page are laid out.

## Impact

- `apps/web/src/components/Battles.tsx` (the top-three cards only).
- No data, query or route changes.
