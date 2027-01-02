# Tasks

Paths under `pages/`, `api/` and `types/` are in `apps/admin/src`.

## 1. Knowledge base in the database

- [ ] 1.1 Add a migration for `public.multi_sounds` (`msd_` ids, unique normalised phrase, syllables, sounds, note, `stamp_audit`, row level security for admins only including delete, a check that sounds and syllables have the same count) with the six first entries, and `tools/src/migration-checks/multi-sounds.mjs`; verify the migration replay passes with checks for anon, user, admin, a duplicate phrase and the first entries
- [ ] 1.2 Document the table and its id prefix in `supabase/CLAUDE.md` and add a line to the supabase changelog; verify both name who may change entries
- [ ] 1.3 Apply the migration to the hosted project; verify `npx supabase migration list` shows it applied and the six entries can be read

## 2. Multis follow text edits

- [ ] 2.1 Place multis again in `prepareSave` in `pages/Verses/BattleVersesPage.tsx` with a pure helper in `pages/Verses/lib/rhyme-tags.ts` that reuses `resolveSyllableSpans`, and keep the editor's tags in step with what was saved; verify with tests for a word typed in front, replaced words, and an automatic save that succeeds in both cases

## 3. Sounds from the knowledge base

- [ ] 3.1 Add the row type and `api/multiSounds.ts` (paged list, load all, save, delete), following `api/techniques.ts`; verify with typecheck
- [ ] 3.2 Add one function to `pages/Verses/lib/multis.ts` that turns text into syllables and sounds from the entries first and the spelling second; verify with tests for imagery, Blades of Chaos, longest entry, whole words only, and no entries giving today's results
- [ ] 3.3 Build `pages/MultiSounds` after the Techniques page, with its route and sidebar link; verify with tests for the count, spelling and duplicate messages
- [ ] 3.4 Use the entries in `MultiForm.tsx`, with the notice when they cannot be loaded; verify with component tests

## 4. Finding multis

- [ ] 4.1 Write the pure `pages/Verses/lib/find-multis.ts` with its constants in one place, reusing `colorMulti` and `getOtherMultis`; verify with a test for each scenario of "Which lines make a draft" and "Drafts never replace multis"
- [ ] 4.2 Measure it, read-only, on the saved tags: share of tags found and of lines flagged at 3 and 4 syllables; verify the figures are in `design.md`, and if 4 is clearly better update the spec and the constant before group 5

## 5. Review and correction

- [ ] 5.1 Let `MultiForm.tsx` start from an existing multi, and add Edit to `RhymeTagsEditor.tsx`; verify with tests for replacing, undo and a multi without sounds
- [ ] 5.2 Add the remember option to `MultiForm.tsx`; verify with tests for two words, a syllable across words, off by default, and a failed store
- [ ] 5.3 Build `pages/Verses/components/ReviewMultisModal.tsx` in the console's Mantine style, using the hallmark skill; verify with tests for ticking, correcting, recolouring, approving, discarding and closing, and that it works with the keyboard alone
- [ ] 5.4 Track changed lines by `uid` in `BattleVersesPage.tsx`, find drafts after each successful save, open the review after the Save button, and save after approving; verify with tests that no draft is ever in a save's input, that automatic saves open nothing, and that a left-out draft stays away until its line changes
- [ ] 5.5 Add Find multis and the Review multis count to the toolbar of `BlocksSyncEditorWorkspace.tsx`, and a history label for approved multis; verify with tests for selected lines, all lines, none found, and one undo removing all approved multis
- [ ] 5.6 Update `apps/admin/CLAUDE.md` and the admin changelog; verify they cover drafts, the knowledge base and where the constants are

## 6. Integration checks

- [ ] 6.1 Run `npm run test` and `npm run typecheck` from the root, and lint and build for the admin; verify all pass
- [ ] 6.2 In the local console, use Find multis on a tagged battle, correct a draft, and close without approving, since there is only the live database; if no admin sign-in is available, report that and rely on the component tests
