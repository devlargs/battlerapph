# Proposal

## Why

On the admin New Uploads page, an upload's title opens YouTube in a new tab, so checking whether an upload is a battle takes the admin away from the console. Every other list in the console plays videos in the shared floating window.

## What Changes

- Clicking an upload's title on New Uploads plays the video in the console's floating YouTube window instead of opening YouTube. Playing another upload replaces the video.
- The title keeps its YouTube link, so a middle-click or a modified click (Ctrl, Cmd, Shift, Alt) still opens YouTube.

## Capabilities

### New Capabilities

### Modified Capabilities
- `upload-watch`: the New Uploads title plays the upload in the floating window rather than linking out.
- `admin-video-player`: New Uploads joins the pages that use the one floating video window.

## Impact

- `apps/admin/src/pages/YoutubeUploads/index.tsx` and its test. Reuses the existing `BattleNameLink` and `useVideoPlayer` store, and the `PlayingVideo` window already mounted in `Layout`.
- No data, migration, edge function or website change.
