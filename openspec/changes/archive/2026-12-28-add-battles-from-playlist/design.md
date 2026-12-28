# Design

## Context

`AddBattlesModal` keeps drafts in `useAddBattles`; `lib/lineup.ts` (pure) turns lines into drafts and matches names on render. The YouTube key lives only in the `youtube` edge function. `BattleNameLink` already plays a video in the `FloatingVideoPlayer`, which sits above modals (z-index 300 over 200).

## Decisions

- **A `playlist` action on the `youtube` function** (admin only), with a pure `playlist.ts` tested under Node like `uploads.ts`. `playlists.list` gives the title, size and existence in one call; `playlistItems.list` pages by 50. At most 5 quota units per playlist. The window stays superadmin only; the action follows the function's other admin actions.
- **Titles are read in the browser** with `battleNameFromTitle` and `parseLineup`, so pasted and playlist battles follow the same rules and match emcees the same way.
- **"Already on the site" is one read of `battles`** by `youtube_id` or an overlap of `youtube_video_urls`, 50 videos at a time. Links are stored in one form (`https://www.youtube.com/watch?v=…`); a later part stored with extra parameters would be missed, and is then caught by the superadmin or by the unique name.
- **Pending lineup text still blocks saving.** If the playlist switch hides that text, saving turns the switch off so the message is visible.
- **The main event lives on the draft.** The window derives which row may show the switch, so two drafts can never both have it. The database trigger still guarantees one per event.
- **The existing Mantine look is kept**: no new styles, components or tokens.

## Risks

- Title formats vary. Whatever is misread is visible in the row and can be corrected before saving.
- The playlist action must be deployed before the console uses it; without it the field shows the function's error.
