# Tasks

Paths are in `apps/admin/src/pages/Verses`.

- [x] 1.1 Find matches anywhere in a line and within one line in `lib/find-multis.ts`, placed in pairs; verify with a test for each scenario of "Which lines make a draft", with line 376 of GL vs Vitrum as one of them
- [x] 1.2 Keep several drafts per line in `mergeDrafts` and remember left-out drafts by place in `hooks/useDraftMultis.ts`; verify with tests for ticks, corrections and a left-out draft beside an approved one
- [x] 1.3 Measure the finished finder read-only on the saved tags and put the figures in `design.md`; verify they are close to the prototype's and that a battle is searched in well under a second
- [x] 2.1 In `components/ReviewMultisModal.tsx`, name rhymes within the same line, give each row's controls a distinct name, and untick overlapping drafts; verify with tests
- [x] 3.1 Update `apps/admin/CLAUDE.md` and the changelog; verify both describe the two lengths
- [x] 3.2 Run `npm run test` and `npm run typecheck` from the root, and lint and build for the admin; verify all pass
