# Tasks

Paths are in `apps/admin/src/pages/Verses`.

- [x] 1.1 Draft the whole battle in `hooks/useDraftMultis.ts` and `BattleVersesPage.tsx`, also when the editor opens; verify with tests for lines saved earlier, Save on an unrelated edit, and decided drafts that stay away
- [x] 1.2 Limit the review to the selected lines after Find multis on a selection; verify that the other drafts keep waiting after approving and after discarding
- [x] 1.3 Measure opening the review and ticking a row with about 600 drafts in a real browser; verify ticking feels immediate, and fix it if it does not
- [x] 2.1 Update `apps/admin/CLAUDE.md` and the changelog
- [x] 2.2 Run `npm run test` and `npm run typecheck` from the root, and lint and build for the admin; verify all pass
