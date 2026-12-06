# Tasks

## 1. Player hook

- [x] 1.1 Add `src/hooks/use-youtube-player.test.tsx` (jsdom, mocked `window.YT`, fake timers) that counts hook-owner renders across poll ticks and covers subscribe/unsubscribe and `seekTo`; verify it fails on the current hook (renders per tick)
- [x] 1.2 Move the position into a ref, expose `getCurrentTime`, set `duration` only when it changes, drop `currentTime`/`setCurrentTime` from the return; verify the hook test passes

## 2. Consumers

- [x] 2.1 Make `BattleWatchPlayer` use `player.getCurrentTime`; verify with web typecheck
- [x] 2.2 Add an `## [Unreleased]` line to `apps/web/CHANGELOG.md`; run web lint/build, root `npm run test` and `npm run typecheck`, and check the battle and watch pages in the running app (playback highlights lines, seek works, React render counts stay flat)

## Workflow follow-up

- Archive the change once verified.
- Commit to `staging` locally with `fixes #25`.
