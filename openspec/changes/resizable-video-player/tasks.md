## 1. Shared window

- [ ] 1.1 Add `components/YoutubeFloater` (window, drag and dock, resize handle with pointer and keyboard, stored width in `admin:video-player-width`); verify with a unit test for the stored width, keyboard resize and limits
- [ ] 1.2 Replace `FloatingVideoPlayer` with `PlayingVideo` (store + embed in the shared window) in `Layout`; move its test over and verify it passes
- [ ] 1.3 Replace the verse editor's `FloatingYoutubePlayer` and its CSS with `BattleVideo` in the shared window; verify the editor still hides/shows and seeks (typecheck + existing tests)

## 2. Checks

- [ ] 2.1 `npm run test -w battlerapph-admin` and root `npm run typecheck` pass
- [ ] 2.2 Update `apps/admin/CLAUDE.md` with a note on the shared window

## Workflow follow-up

- Archive the change once verified
