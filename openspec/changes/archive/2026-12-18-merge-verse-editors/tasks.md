# Tasks

## 1. Editor page handles every battle

- [x] 1.1 In `BattleVersesPage`, always render the workspace (drop the "Add lines from the verses table first" message); verify with a `BattleVersesPage.test.tsx` case for a battle with no lines
- [x] 1.2 Add an "Add line" toolbar button to `BlocksSyncEditorWorkspace` that appends a line (speaker/round copied from the last line, else the first speaker and round 1) and focuses it, plus an empty-list hint; check it in the browser-free typecheck and the editor tips text
- [x] 1.3 Update `apps/admin/CHANGELOG.md` under `## [Unreleased]`

## 2. One edit action on the Verses list

- [x] 2.1 Replace the Lines and Update buttons in `VersesTable` with one "Edit verses" button that navigates to `/admin/battles/:id/verses`
- [x] 2.2 Delete `VerseLinesModal`, `VirtualVerseLinesList`, `VerseLineRow`, `VerseGroupsEditor` and the lines-modal state in `useVerse`; verify nothing imports them (`npm run typecheck`, `npm run lint -w battlerapph-admin`)

## 3. Verification

- [x] 3.1 `npm run test` and `npm run typecheck` pass from the root

## Workflow follow-up

- Archive the change once verified.
