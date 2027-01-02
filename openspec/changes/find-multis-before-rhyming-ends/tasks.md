# Tasks

Paths are in `apps/admin/src/pages/Verses`.

- [ ] 1.1 Find possible multis before a rhyming end in `lib/find-multis.ts`, joined where they overlap; verify with the three lines of the proposal and a test for each scenario
- [ ] 1.2 Colour them by the syllables they rhyme with, also next to saved multis and after a correction; verify with tests
- [ ] 1.3 Measure the finished finder read-only and put the figures in `design.md`; verify the other drafts are the same as before
- [ ] 2.1 In `components/ReviewMultisModal.tsx`, name every line a possible multi may rhyme with and explain why it starts unticked; verify with tests, and that Approve leaves it out
- [ ] 3.1 Update `apps/admin/CLAUDE.md` and the changelog
- [ ] 3.2 Run `npm run test` and `npm run typecheck` from the root, and lint and build for the admin; verify all pass
