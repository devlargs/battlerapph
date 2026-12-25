# Proposal

## Why

An event page lists its battles alphabetically, so the battles people come for can sit at the bottom of a long card.

## What Changes

- The event page lists its battles by YouTube views, most viewed first. Equal views, and battles with no recorded views, follow by name.
- The page's structured list of battles and its search description use the same order.
- The mobile app's event screen uses the same order.

Out of scope: a sort control, any layout change, and the order of "More from the event" on battle pages.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `event-pages`: new "Order of an event's battles"; "Event page" no longer says "by name".

## Impact

- `packages/data`: one shared ordering helper and its test.
- `apps/web`: event page, its loader, `CHANGELOG.md`.
- `apps/mobile`: event screen.
- No migration, dependency or environment variable.
