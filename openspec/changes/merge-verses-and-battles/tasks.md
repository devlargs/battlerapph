# Tasks

All paths are in `apps/admin/src` unless they say otherwise.

## 1. Filters panel

- [ ] 1.1 Add a pick-one dropdown kind to `components/PageHeader/AdvancedFilters.tsx` (clearable, keeps the panel open, counts as one filter in use); verify with new cases in `PageHeader.test.tsx` for picking, clearing and the count

## 2. Merged list

- [ ] 2.1 Extend `pages/Battles/store/useBattle.ts` with the verse status (fixed order), verse completeness and video filters, the `status` and `updatedAt` sorts and the default order; verify with typecheck
- [ ] 2.2 Put the filters, default order, "Clear Filters" rule, search placeholder and `JudgingModal` on `pages/Battles/index.tsx`; verify by moving every case of `pages/Verses/index.test.tsx` into `pages/Battles/index.test.tsx`, plus combined-filter, Video dropdown and verse completeness cases
- [ ] 2.3 Create `pages/Battles/components/BattleRowActions.tsx` with the visible actions and the "More" menu, keeping the `import.meta.env.DEV` guard; verify with tests for promo, Empty and Published rows, each confirmation, and the menu's accessible name
- [ ] 2.4 Rework the columns of `BattlesTable.tsx` as in design.md, with `resizeKey="battles"`; verify with tests for the Verses, Event, Type and Updated cells and the sort headers
- [ ] 2.5 Move the Generate Verse and queue cases of `pages/Verses/components/VersesTable.test.tsx` to the Battles table; verify they all pass there

## 3. Retire the Verses list

- [ ] 3.1 Redirect `/admin/verses` in `Router.tsx` and remove "Verses" from `NavBar.tsx`; verify with a redirect test and the updated `NavBar.test.tsx`
- [ ] 3.2 Point the links and Cancel of `BattleVersesPage.tsx` to `/admin/battles` as "Back to battles", and reword the Judging message in `BlocksSyncEditorWorkspace.tsx`; verify that searching `src` for `/admin/verses` finds only the redirect and its test
- [ ] 3.3 Delete `pages/Verses/index.tsx`, `components/VersesTable.tsx`, `store/useVerse.ts` and their moved tests; verify typecheck and lint pass
- [ ] 3.4 Update `apps/admin/CLAUDE.md`, `apps/admin/README.md`, `supabase/CLAUDE.md` and the comment in `api/battleLive.ts`, and add a changelog line to `apps/admin/CHANGELOG.md` that mentions the new order and the one-time column reset; verify that no doc still sends admins to a Verses list

## 4. Integration checks

- [ ] 4.1 Run `npm run test` and `npm run typecheck` from the root and `npm run lint -w battlerapph-admin`; verify all pass
- [ ] 4.2 Run `npm run build -w battlerapph-admin`; verify `grep -rE "generate-verse|transcription-queue|Generate verse range" apps/admin/dist` finds nothing
- [ ] 4.3 In the local console check the redirect, combined filters, opening and leaving the editor, Judging, every "More" action up to its confirmation, and the toolbar and menu at a narrow width, saving only on a test battle; if no admin sign-in is available, report that and rely on the component tests
