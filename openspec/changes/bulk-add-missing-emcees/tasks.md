# Tasks

## 1. Logic

- [ ] 1.1 Add `unknownNames(drafts, matchEmcees)` to `pages/Battles/lib/lineup.ts` with tests

## 2. Window

- [ ] 2.1 Add the "Add N new emcees" button beside "Create N battles" in `AddBattlesModal.tsx`
- [ ] 2.2 Confirm with `modals.openConfirmModal` listing the names; create them one by one; report refused ones
- [ ] 2.3 Disable the button while saving battles or adding an emcee, and disable Create and single buttons while it runs
- [ ] 2.4 Test the button, confirmation and partial failure in `AddBattlesModal.test.tsx`

## 3. Docs and checks

- [ ] 3.1 Mention the button in `apps/admin/CLAUDE.md` ("Adding multiple battles")
- [ ] 3.2 Run `npm run test` and `npm run typecheck`
