# Tasks

## 1. Shared parts

- [ ] 1.1 Move the "Created" leaving row out of `DraftBattleRow` and the one-by-one saving out of `createBattles`; verify the battles window tests still pass
- [ ] 1.2 Add `useCreateEvents` to `src/api/events.ts`

## 2. Console

- [ ] 2.1 Add line and date parsing, draft checks and save arguments as pure code; verify with unit tests
- [ ] 2.2 Add the store and the "Add multiple" window; verify with component tests for pasting, shared picks, missing fields and a refused event
- [ ] 2.3 Show the button to superadmins only; verify with a page test
- [ ] 2.4 Look at the window in a browser, wide and narrow

## 3. Wrap up

- [ ] 3.1 Add a changelog line and a note in `apps/admin/CLAUDE.md`
- [ ] 3.2 Run the root tests and typecheck and the admin lint
