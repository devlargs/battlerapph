# Tasks

## 1. Verse editor

- [x] 1.1 List every verse group in the picker and match by words; verify with unit tests for the matching and a test of the select
- [x] 1.2 Name referenced groups of other battles on chips and in the reference windows; verify with a test
- [x] 1.3 Update `apps/admin/CLAUDE.md` and `apps/admin/CHANGELOG.md`

## 2. Website

- [x] 2.1 Name the battle on the chip and keep the exact start time in watch links (`packages/data`); verify with unit tests
- [x] 2.2 Play a group of the same battle in place; pause and open a group of another battle in the same tab; verify with component tests
- [x] 2.3 Play on arrival, and return to the moment left on Back; verify in a browser (navigation, pause, play state and Back checked; YouTube does not stream to an automated browser)
- [x] 2.4 Update `apps/web/CLAUDE.md` and `apps/web/CHANGELOG.md`

## 3. Checks

- [x] 3.1 Run `npm run test` and `npm run typecheck` from the root, and the admin's lint; all pass
