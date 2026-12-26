# Proposal

## Why

The event picker in the battle form lists events A to Z. Admins mostly add battles to recent events, so they have to search or scroll for them.

## What Changes

- In the Create Battle and Update Battle forms, the event picker lists events by event date, newest first. Events with no date come last.

"Newest" means the event's date, as on the website's events list, not when the record was added.

Out of scope: the event picker in the verse editor's reference form, which stays A to Z, and the league and location pickers.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-management`: "Battle form" defines the order of the event picker.

## Impact

- `apps/admin`: the shared event picker (an optional order), the battle form, a test, `CHANGELOG.md`.
- No migration, dependency or environment variable.
