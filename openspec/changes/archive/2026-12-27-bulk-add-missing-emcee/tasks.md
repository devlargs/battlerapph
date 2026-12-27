# Tasks

## 1. Add Emcee

- [x] 1.1 In `apps/admin/src/pages/Battles/lib/lineup.ts`, tell a name with no match from one that fits several emcees, with a test
- [x] 1.2 In `apps/admin/src/api/emcees.ts`, put a created emcee in the cached directory, so a failed refetch cannot offer the button again
- [x] 1.3 Show "Add Emcee" under each unmatched name in `DraftBattleRow`, one creation at a time across the list, wired in `AddBattlesModal`, with tests for success, a repeated name, a refusal and an ambiguous name
- [x] 1.4 Add a line under `[Unreleased]` in `apps/admin/CHANGELOG.md` and update `apps/admin/CLAUDE.md`

## 2. Verification

- [x] 2.1 Run the root typecheck and tests and the admin lint and prettier checks
