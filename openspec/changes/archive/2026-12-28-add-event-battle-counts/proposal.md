# Proposal

## Why

The Events page does not say how many battles an event has or how many of them have a video, so an admin has to open every event to find the ones that still need work.

## What Changes

- The Events table gets a **Battles** column with the number of battles.
- It gets a **Videos** column reading "videos/battles", for example 3/10.
- **Advanced filters** gets a **Battle videos** dropdown: No battles yet, No videos yet, Some videos missing, All videos added. Several can be picked.

Out of scope: sorting by these numbers, and the public website.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `event-management`: two columns in the event list and a filter by how many battles have a video.

## Impact

- `supabase`: a migration with three read-only computed columns on `events`, plus a migration check.
- `apps/admin`: `api/events.ts` and the Events page.
