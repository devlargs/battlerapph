# Tasks

## 1. Sounds and colours

- [ ] 1.1 Add helpers in `apps/admin/src/pages/Verses/lib/multis.ts` for syllable splitting, sound guessing, rhyme matching and colour generation, tested with the multis of Poison13 and GL
- [ ] 1.2 Carry the optional `sound` through `rhyme-tags.ts`, `verse-normalization.ts` and `types/database.ts`, with a test

## 2. Editor

- [ ] 2.1 Build the multi form (syllables, sounds, coloured preview, match note, colour override)
- [ ] 2.2 Add the Highlight multis switch and open the form from `LineTextHighlightField`, with a test
- [ ] 2.3 Use the form in the line's rhyme window

## 3. Finish

- [ ] 3.1 Update `apps/admin/CHANGELOG.md` and `apps/admin/CLAUDE.md`
- [ ] 3.2 Check the flow in a browser, in light and dark mode
- [ ] 3.3 Run the root typecheck and tests and the admin lint and prettier checks
