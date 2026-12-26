# Tasks

## 1. Admin Battles list

- [x] 1.1 Remove the "No video yet" `Badge` from the Name column in `apps/admin/src/pages/Battles/components/BattlesTable.tsx`
- [x] 1.2 Add the user-facing line to `## [Unreleased]` in `apps/admin/CHANGELOG.md` (for example: "the Battles list no longer marks battles with no video with a badge; their names are plain text instead")

## 2. Verification

- [x] 2.1 Run `npm run typecheck` from the repo root
- [x] 2.2 Run `npm run test -w battlerapph-admin` (or `npm run vitest -w battlerapph-admin`) and confirm it passes
- [x] 2.3 Confirm no admin test asserts the removed badge text

## 3. Specs and commit

- [x] 3.1 Archive the change so `openspec/specs/battle-management/spec.md` picks up the delta
- [x] 3.2 Commit locally on `staging` with a single title line (`style: ...`), no body, no trailers
