# Proposal

## Why

In the verse editor, the play button of the line the video is paused on resumes from where the video stopped. Admins use the button to hear a line again and check its time, so it should always start at that line's time.

## What Changes

- The play button of every line plays from that line's time, also on the line the video is paused on.
- Pausing works as before.
- The "Resume" tooltip and label are gone: a play button always says it plays from the line's time.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: the line button no longer resumes from the middle of a line.

## Impact

- `apps/admin`: `BlocksSyncLineRow.tsx`, `BlocksSyncEditorWorkspace.tsx`, `usePlayingLine.ts`, `BattleVersesYoutubeContext.tsx`, `BattleVideo.tsx`, `useYoutubePlayer.ts`, their tests, `CLAUDE.md` and the changelog. No new dependency.
