# Tasks

## 1. Search link

- [x] 1.1 Change `versePath` to return `/battles/<slug or id>/watch?t=<timestamp>` and add a test in `packages/data/src/__tests__/omnisearch-paths.test.ts`; verify with `npx turbo run test --filter=@battlerapph/data`
- [x] 1.2 Update the search box footnote to say line matches open watch mode at that line; verify by reading the rendered copy in `OmnisearchResults.tsx`

## 2. Land on the line

- [x] 2.1 Pass `initialTimestamp` from `BattleWatchPlayer` through the watch sidebar to `LyricsSidebar` and scroll the start line into view once in synced view; verify with `npm run typecheck` and by opening a watch link with `t` in the dev server
- [x] 2.2 Add a web CHANGELOG `[Unreleased]` line; verify the entry exists

## 3. Integration

- [x] 3.1 Run `npm run test` and `npm run typecheck` from the root and verify both pass

## Workflow follow-up

- Archive the change after implementation and verification.
