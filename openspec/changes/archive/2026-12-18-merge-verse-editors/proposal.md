# Proposal

## Why

Each row on the admin Verses page has two buttons that edit the same battle verses: **Lines** opens a table modal, and **Update** opens the full editor page. Admins can't tell which one to use. The editor page already does almost everything the modal does, and more (references, undo/redo, video, search). The only things it can't do are start a battle that has no lines yet and add a line without a keyboard shortcut.

## What Changes

- Replace the **Lines** and **Update** buttons on each Verses row with one **Edit verses** button that opens the editor page.
- The editor page opens for battles with no lines (no more "Add lines from the verses table first"). It shows an empty list with a hint.
- The editor toolbar gets an **Add line** button that appends a line at the end. Ctrl+Enter still inserts a line below the current one.
- Deleting every line leaves the editor open with the empty list, so a battle can still be saved with no lines.
- **BREAKING (admin UI only)**: remove the Lines modal and its bulk edit by line-id range. The editor page's selection (drag, Shift+click, checkboxes) and its speaker/round/delete toolbar replace them.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: the Verses list has a single edit action that opens the editor; the line editor can start from no lines and has an Add line button.

## Impact

- `apps/admin/src/pages/Verses`: `VersesTable`, `index.tsx`, `BattleVersesPage`, `BlocksSyncEditorWorkspace`, and the `useVerse` store. The modal-only components are deleted: `VerseLinesModal`, `VirtualVerseLinesList`, `VerseLineRow`, `VerseGroupsEditor`.
- No database, API or website changes.
