# Proposal

## Why

The Events page adds one event at a time: open the form, pick the same league
and often the same location again, click through the calendar to an old month,
save, repeat. Adding a league's back catalogue means doing that dozens of
times. The Battles page already has "Add multiple"; events do not.

## What Changes

- Superadmins get an **Add multiple** button beside Add on the Events page.
- It opens one window: pick the league and location once, paste the events as
  text ("Ahon 15 - Dec 14, 2024", one per line), and every line becomes an
  event with its name and date filled in.
- Each event can use another league or location, and takes an optional picture
  link and the "Date is an estimate" switch.
- Events can also be added one by one in the same window, without pasting.
- All of them are created with one button. An event that fails stays in the
  window with its reason; the others are saved.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `event-management`: superadmins can create many events at once.

## Impact

- `apps/admin`: the Events page and `src/api/events.ts`. The "Created" row
  animation of the battles window moves to a shared component.
- No migration, dependency or environment variable.
- Out of scope: uploading or pasting picture files and writing other notes
  (both stay in the event form), and adding battles in the same window.
