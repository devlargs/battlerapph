# Proposal

## Why

More admins will soon edit battles and their verses at the same time. Today an admin only sees another admin's change after reloading. Two admins can then edit the same battle without knowing it: one overwrites the other's battle details, or one loses verse edits when the save is refused for a newer revision.

## What Changes

- When an admin creates, edits or deletes a battle (details, participants, verses, judging, publish state), every other admin on the Battles or Verses pages sees the change within seconds, without reloading.
- Lists update the changed row in place (or reload when the change can move or remove it, as for an admin's own edits).
- An admin who has a battle open (the battle drawer or the verse editor) is told when someone else saves that battle, with who saved it. The verse editor asks them to reload before saving, since saving would be refused anyway.
- Admins see who else has the same battle open: a marker on the battle's row in the Battles and Verses lists, and a notice in the drawer and the verse editor.
- Only signed-in admins can receive these updates or announce their presence. The messages carry the battle id, the kind of change and the admin's username, never lyrics or other battle data.
- Updates that are not made by an admin (the website's daily YouTube stats refresh) are not broadcast.
- Scope: Battles and Verses pages only.

## Capabilities

### New Capabilities

- `admin-live-updates`: live battle changes and editing presence between admins on the Battles and Verses pages.

### Modified Capabilities

None.

## Impact

- New migration: a trigger on `battles` that broadcasts admin changes with Supabase Realtime on a private `admin:battles` topic, and policies on `realtime.messages` that let only admins receive and send on it; a check in `tools/src/migration-checks/` and Realtime stubs in `tools/src/verify-migrations.mjs`.
- `apps/admin`: a realtime subscription in `src/api/` (no new dependency: Supabase Realtime is part of supabase-js), mounted on the Battles and Verses pages; row markers, drawer and editor notices; tests; `CHANGELOG.md`.
- `supabase/CHANGELOG.md`. The admin CSP already allows `wss:`.
