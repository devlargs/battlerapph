# Tasks

## 1. Database

- [x] 1.1 Add the migration (flag, one per event, rules, `save_battle`) and a check in `tools/src/migration-checks`; verify the replay passes
- [x] 1.2 Apply it to the remote project; verify the existing event and battle reads still work there

## 2. Admin

- [x] 2.1 Read and write the main event in the event and battle API modules
- [x] 2.2 Add the Main Event column, the View battles button and the dialog; verify with a test of listing, setting, removing and parts
- [x] 2.3 Add the switch to the battle form; verify with tests of create, update, moving events and parts

## 3. Finish

- [x] 3.1 Update both changelogs and `supabase/CLAUDE.md`; verify the tests, lint and typecheck pass
