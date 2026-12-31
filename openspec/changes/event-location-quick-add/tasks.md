# Tasks

## 1. Select

- [ ] 1.1 Add an optional `createOption` to `AsyncSelect` (sentinel option at the end, kept through filtering, never passed to `onChange`, named after the typed text unless it matches an option exactly); verify with a unit test.

## 2. Quick location window

- [ ] 2.1 Add `components/QuickLocationModal` (name, address, province, optional Google Maps link; saves not complete with phone/email "N/A"; returns the saved location); verify with a unit test for save input and the missing-province refusal.
- [ ] 2.2 Wire `LocationSelect` to open it from the create option and pick the saved location (shown at once); verify the event form and Add multiple events rows both get it, with the existing tests still passing.

## 3. Docs and checks

- [ ] 3.1 Note the feature in `apps/admin/CHANGELOG.md` `[Unreleased]` and the admin `CLAUDE.md`; run `npm run typecheck` and `npm run test` from the root, both passing.

## Workflow follow-up

- Archive the change with `/openspec-archive` once applied and verified.
