# Tasks

## 1. Lines per tab

- [x] 1.1 Prune collapsed runs against both tabs in `lib/speaker-runs.ts`; verify with `speaker-runs.test.ts`
- [x] 1.2 Feed rows, search, selection, drag, playback and reveal from the open tab's lines in `BlocksSyncEditorWorkspace.tsx`; verify with typecheck and the workspace tests
- [x] 1.3 Keep edits (Ctrl+Enter, paste, Backspace, delete, Add line) correct on the whole battle; verify with a test that inserts around a hidden line

## 2. Tabs

- [x] 2.1 Add the Lyrics and Hidden lyrics tabs with counts, empty messages, cleared selection and kept scroll position; verify with workspace tests
- [x] 2.2 Remove the Hidden badge, dimming and collapsed-row note; verify with typecheck and lint

## 3. Finish

- [x] 3.1 Update `apps/admin/CLAUDE.md` and `CHANGELOG.md`; verify by reading them against the behaviour
- [x] 3.2 Run `npm run test`, `npm run typecheck` and the admin lint and prettier checks; verify all pass
