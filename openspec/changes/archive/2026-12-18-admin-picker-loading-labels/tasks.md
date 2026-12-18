# Tasks

## 1. Shared pickers

- [x] 1.1 Add a `resolving` prop to `AsyncMultiSelect` and `AsyncSelect`: while true and a selected value has no known label, render the field disabled with an empty value, a "Loading…" placeholder and a loader (verify: component test shows no id and a loader)
- [x] 1.2 Pass `resolving` from `EmceeSelect`, `EmceeSingleSelect` and `JudgeSingleSelect`, driven by the by-ids query's loading state (verify: `npm run typecheck`)

## 2. Verification

- [x] 2.1 Add a test that opens the multi-select with unresolved ids and asserts the ids are not rendered and the loading placeholder is (verify: `npm run test -w battlerapph-admin`)
- [x] 2.2 Add a CHANGELOG line under `## [Unreleased]` in `apps/admin/CHANGELOG.md`; run root `npm run test` and `npm run typecheck`

## Workflow follow-up

- Archive the change and commit locally on `staging`.
