# Tasks

## 1. Database

- [x] 1.1 Add a migration with `events.note` (not blank, at most 500 characters) and `note` in `web_event_detail`
- [x] 1.2 Add `tools/src/migration-checks/event-note.mjs`: an admin saves and clears a note, a user cannot, blank and 501-character notes are refused, and `web_event_detail` returns the note or null. Verify with `npm run test -w battlerapph-tools`
- [x] 1.3 Apply the migration to the hosted project and verify `web_event_detail` returns `note` with the anon role

## 2. Admin

- [x] 2.1 Add `note` to the event row type, API, store and table's update values
- [x] 2.2 Add the Note field to `EventFormDrawer`, with tests for saving, clearing and the length limit

## 3. Website

- [x] 3.1 Add `note` to `EventDetail` in `packages/data`, and show it in the facts block of `EventDetail.tsx`, with tests for an event with and without a note
- [x] 3.2 Look at the page with a short and a long note at phone and desktop widths

## 4. Wrap-up

- [x] 4.1 Add Unreleased lines to the supabase, admin and web changelogs
- [x] 4.2 Run `npm run test`, `npm run typecheck` and the admin lint
