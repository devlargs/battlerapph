# Proposal

## Why

Nothing records which battle headlined an event, and the Events page gives no way to see the battles held at an event without searching for them on the Battles page.

## What Changes

- Each event on the Events page gets a **View battles** button. It opens a dialog listing the event's battles, where an admin can set one as the main event, replace it or remove it.
- The Events table gets a **Main Event** column.
- The Create Battle and Update Battle forms get a **Set this battle as main event** switch.
- An event has at most one main event. Setting another replaces it.

Assumptions:
- A later part of a battle uploaded in parts cannot be the main event; its part 1 can.
- A promo battle can be the main event.
- Moving a battle to another event does not carry the setting over, so it never replaces the other event's main event by accident.

Out of scope: showing the main event on the website or in the mobile app, and guessing main events for existing events.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `event-management`: the event list shows the main event; adds the event's battles dialog and the main event rules.
- `battle-management`: adds the main event switch to the battle form.

## Impact

- `supabase`: one migration (a column on `battles`, its rules, `save_battle`), a migration check, `CHANGELOG.md`, `CLAUDE.md`.
- `apps/admin`: event and battle API modules, Events table, a new dialog, the battle form, tests, `CHANGELOG.md`.
- No dependency or environment variable.
