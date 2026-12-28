# Tasks

## 1. Playlist reading

- [x] 1.1 Add `extractYoutubePlaylistId` to `packages/utils` with tests
- [x] 1.2 Add `youtube/playlist.ts` and the `playlist` action, with `tools/src/function-checks/youtube-playlist.test.mjs` covering paging, a missing playlist, a too long one and a failed call
- [x] 1.3 Document the action in `supabase/CLAUDE.md`, add the CHANGELOG line and deploy the function

## 2. Add multiple window

- [x] 2.1 Add `playlistBattles` to `lib/lineup.ts` and the playlist and used-video reads to `src/api/battles.ts`, with tests
- [x] 2.2 Add the "Add from video playlist" switch, the link field and the report of videos left out
- [x] 2.3 Turn an entered YouTube link into a link that plays in the floating player, with a change button
- [x] 2.4 Add the "Main event" switch, shown on one battle at a time, and the note for an event that has one
- [x] 2.5 Extend `AddBattlesModal.test.tsx`; update `apps/admin/CLAUDE.md` and CHANGELOG

## 3. Verification

- [x] 3.1 Root `npm run test`, `npm run typecheck` and the admin lint pass
- [x] 3.2 Check the deployed action refuses a caller without a session, and the window in a browser with a faked playlist answer. A real playlist needs a signed-in admin and is left to the owner
