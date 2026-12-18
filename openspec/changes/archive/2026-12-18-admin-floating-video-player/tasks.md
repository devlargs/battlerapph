# Tasks

## 1. Floating player

- [x] 1.1 Add `src/store/useVideoPlayer.ts` (zustand: current video, `play`, `close`) and verify with a unit test that `play` replaces the current video and `close` clears it
- [x] 1.2 Add `src/components/FloatingVideoPlayer` (fixed bottom-right, embed iframe keyed by video id, title, close button; renders nothing without a video) with tests that it shows the embed for the current video and closes; mount it once in `Layout`

## 2. Battle name link

- [x] 2.1 Change `BattleNameLink` to keep the watch URL `href`, drop `target="_blank"`, and on a plain click prevent default and play the video in the floating player; update its tests (no `target`, click sets the store's video, second click replaces it)
- [x] 2.2 Add an admin CHANGELOG line under `[Unreleased]`

## 3. Verification

- [x] 3.1 Run `npm run test` and `npm run typecheck` from the root and confirm both pass

## Workflow follow-up

- Archive the change once implemented and verified.
