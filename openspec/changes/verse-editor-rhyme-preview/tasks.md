# Tasks

## 1. Rhyme preview

- [ ] 1.1 Add a helper to `apps/admin/src/pages/Verses/lib/rhyme-tags.ts` that splits a line into plain and marked parts, with a test
- [ ] 1.2 Draw the marks behind the text in `LineTextHighlightField`, passed from `BlocksSyncEditorWorkspace` through `BlocksSyncLineRow`, with a test
- [ ] 1.3 Add a line under `[Unreleased]` in `apps/admin/CHANGELOG.md`

## 2. Verification

- [ ] 2.1 Check in a browser, in light and dark mode, that marks sit on their syllables, also on wrapped lines
- [ ] 2.2 Run the root typecheck and tests and the admin lint and prettier checks
