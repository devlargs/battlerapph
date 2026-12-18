# Tasks

## 1. Battle name link

- [x] 1.1 Render the Name column in `BattlesTable.tsx` as an anchor to the first YouTube watch URL (`youtubeWatchUrl` of the first readable id from `youtubeVideoUrls`, else `youtubeId`) with `target="_blank"` and `rel="noopener noreferrer"`, falling back to plain text; verify with a unit test for the name cell covering both cases (`npm run vitest -w battlerapph-admin`)
- [x] 1.2 Add a user-facing line under `## [Unreleased]` in `apps/admin/CHANGELOG.md`; verify `npm run test` and `npm run typecheck` pass from the root

## Workflow follow-up

- Archive the change once verified.
