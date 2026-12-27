# Proposal

## Why

Admins can already mark one battle of an event as its main event, but the public website never shows it. Visitors cannot tell which battle headlined the card.

## What Changes

- The event page marks its main event battle with a "Main event" label beside the battle's name.
- The battle page shows the same label beside the event's name in the header.
- The public battle data says whether a battle is its event's main event. A later part of a battle follows part 1, because only part 1 can carry the mark.

Out of scope: the order of an event's battles (it stays by views), the `/battles` list, emcee battle histories, search results and the mobile app's screens.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `event-pages`: the lineup marks the main event.
- `battle-detail`: the header marks a main event battle.

## Impact

- `supabase`: a migration replaces `web_battle_card` to add `isMainEvent`; `web_event_battles` and `web_battle_detail` carry it without changes. The change is additive.
- `packages/data`: battle types gain the optional `isMainEvent`.
- `apps/web`: event page lineup and battle page header.
- `design.md` is skipped: there is one additive field and no open technical decision.
