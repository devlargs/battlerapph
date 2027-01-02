# Tasks

## 1. Verse editor

- [x] 1.1 Give lines without a permanent id one when they enter the editor; verify with a page test
- [x] 1.2 Save one at a time and keep edits typed during a save; verify with a page test
- [x] 1.3 Save one second after the last line edit and when leaving; verify with page tests and a workspace test that only row edits start it
- [x] 1.4 Show the save status and rename Cancel to Close; verify with page tests
- [x] 1.5 Wait for a running save before loading the editor; verify with a page test
- [x] 1.6 Update `apps/admin/CLAUDE.md` and `apps/admin/CHANGELOG.md`

## 2. Checks

- [x] 2.1 Run `npm run test` and `npm run typecheck` from the root, and the admin's lint and prettier; all pass
