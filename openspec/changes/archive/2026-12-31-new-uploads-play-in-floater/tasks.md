# Tasks

## 1. New Uploads plays in the floating window

- [x] 1.1 Render each upload's title with `BattleNameLink` (name = upload title, video = the upload's watch URL) instead of an external `Anchor`
- [x] 1.2 Update `YoutubeUploads/index.test.tsx`: titles keep their YouTube href, a plain click calls `useVideoPlayer.play` with the upload's video id and title, a Ctrl-click does not
- [x] 1.3 Note the change under `## [Unreleased]` in `apps/admin/CHANGELOG.md`

## 2. Verify

- [x] 2.1 `npm run test` and `npm run typecheck` pass

## Workflow follow-up

- Archive the change and commit to `staging`
