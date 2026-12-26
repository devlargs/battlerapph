# Tasks

## 1. Data

- [ ] 1.1 Return the suggested text with each waiting correction; verify with the `packages/data` tests

## 2. Corrections state

- [ ] 2.1 Give each line its correction (status and text) and keep unsent text per line; verify with the `use-line-corrections` tests

## 3. Editing in the line

- [ ] 3.1 Add the in-line editor (Enter sends, Escape cancels, sign-in, errors) and the note with the sent text; verify with component tests
- [ ] 3.2 Use both in the battle page transcript and remove its dialog; verify in a browser at desktop and phone width
- [ ] 3.3 Use both in watch mode, synced and plain, pause following the video while editing, and remove its dialog; verify in a browser in both themes

## 4. Finish

- [ ] 4.1 Update the web changelog and `apps/web/CLAUDE.md`; verify `npm run test` and `npm run typecheck` pass
