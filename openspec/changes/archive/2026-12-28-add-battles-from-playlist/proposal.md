# Proposal

## Why

Leagues upload an event's battles as one YouTube playlist (for example Motus Battle's "KALAYAAN 2", 10 videos). To add them, the superadmin types the lineup and pastes each link by hand. The window also gives no way to watch a battle to see who won, and no way to mark the main event.

## What Changes

- **Add multiple** gets an "Add from video playlist" switch. With it on, the window takes a playlist link instead of a typed lineup and adds one battle per battle video, with the emcees, name and link filled in. Nothing is saved until the superadmin checks the list and creates the battles.
- Videos that are not battles, are already in the list, or already belong to a battle on the site are left out, and the window says which.
- An entered YouTube link becomes a clickable link that plays in the console's floating player, with a button to change it.
- Each battle gets a "Main event" switch. While one battle has it on, the others do not show it. An event that already has a main event says so and offers no switch.
- The `youtube` edge function gets a `playlist` action for admins.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `battle-management`: adding battles from a playlist, playing a video while adding, and the main event switch while adding.
- `youtube-integration`: reading a playlist's videos.

## Impact

- `apps/admin`: the Add multiple window, its store and lineup rules, `src/api/battles.ts`.
- `packages/utils`: a helper that reads the playlist id from a link.
- `supabase` edge function `youtube`: the `playlist` action, deployed by hand. No migration.
- No new dependency or environment variable: the function's existing `YOUTUBE_API_KEY` is used.
