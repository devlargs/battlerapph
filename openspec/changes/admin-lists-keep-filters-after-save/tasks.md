# Tasks

## 1. Keep list state on drawer/modal close

- [ ] 1.1 Remove `searchValue: ''` from the reset functions in the Battles, Emcees, Leagues, Locations, Reppin, Techniques, Founders, Events and Users stores; verify by grepping that no `reset*Store` sets `searchValue`
- [ ] 1.2 Make `resetContactStore` and `resetFeedbackStore` reset only the modal state (`openModal`, `selectedContact`/`selectedFeedback`), not search, page, sort or filters; verify by reading both stores
- [ ] 1.3 Add a vitest test that sets list state on every list store, calls its reset function, and checks search, page, sort and filters are unchanged while drawer/modal state is reset; verify `npm run vitest -w battlerapph-admin` passes
- [ ] 1.4 Add a user-facing line under `## [Unreleased]` in `apps/admin/CHANGELOG.md`

## 2. Verify

- [ ] 2.1 Run `npm run test` and `npm run typecheck` from the root; both pass

## Workflow follow-up

- Archive the change once implemented and verified.
