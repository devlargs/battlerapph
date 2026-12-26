# Tasks

## 1. Database

- [ ] 1.1 Add the migration (flag, one per event, rules, `save_battle`) and a check in `tools/src/migration-checks`; verify the replay passes
- [ ] 1.2 Apply it to the remote project; verify the existing event and battle reads still work there

## 2. Admin

- [ ] 2.1 Read and write the main event in the event and battle API modules
- [ ] 2.2 Add the Main Event column, the View battles button and the dialog; verify with a test of listing, setting, removing and parts
- [ ] 2.3 Add the switch to the battle form; verify with tests of create, update, moving events and parts

## 3. Finish

- [ ] 3.1 Update both changelogs and `supabase/CLAUDE.md`; verify the tests, lint and typecheck pass
