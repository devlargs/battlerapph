# Tasks

## 1. Helpers

- [ ] 1.1 Add the in-range check and the range replacement to `verse-lines.ts`; verify with unit tests for both boundaries and an open end
- [ ] 1.2 Add verse group trimming for removed lines to `verse-groups.ts`; verify with unit tests for a group inside, partly in, around and outside the range

## 2. Editor

- [ ] 2.1 Replace the lines in the verse editor with tags, references and groups cleaned up as one edit; verify in `BlocksSyncEditorWorkspace.test.tsx`
- [ ] 2.2 Reword the form and the message; verify in `GenerateVerseRange.test.tsx`, including that a failure changes nothing
- [ ] 2.3 Update `README.md`, `CLAUDE.md` and `CHANGELOG.md` in `apps/admin`

## 3. Integration

- [ ] 3.1 Run the root typecheck and tests and the admin lint
