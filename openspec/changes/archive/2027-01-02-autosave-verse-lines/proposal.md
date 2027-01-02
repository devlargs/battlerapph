# Proposal

## Why

In the verse editor nothing is stored until the admin clicks **Save**. Typed
corrections are lost when the page is reloaded or the browser closes first.

## What Changes

- After an admin edits a line in its row (text, time, speaker or round), the
  editor saves by itself one second after the last change.
- An automatic save stores what the **Save** button stores: the whole editor,
  including other edits not saved yet. Those other edits do not start a save.
- Leaving the editor within that second saves right away.
- The editor says whether it is saving, saved, has unsaved changes, or why it
  could not save, without a pop-up for each save.
- Lines added in the editor get their permanent id at once, so that frequent
  saves followed by inserted lines cannot give a line another line's id.
- **Cancel** becomes **Close**, because it does not undo saved edits.

Conflict with the current specs: `verse-generation` says generated range lines
are not stored until the superadmin saves. A line edit after that now stores
them too, so that requirement is changed.

Out of scope: automatic saving after adding, deleting, hiding or moving lines,
bulk edits, undo, rhymes, references and verse groups.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: automatic saving of line edits and its status.
- `verse-generation`: when the lines of a range are stored.

## Impact

- `apps/admin/src/pages/Verses`: `BattleVersesPage`, the editor workspace and
  `lib/verse-lines.ts`, with tests; `apps/admin/src/api/battles.ts`.
- Docs: `apps/admin/CLAUDE.md`, `apps/admin/CHANGELOG.md`.
- Edits to a published battle reach the website without clicking Save.
- No migration, new dependency or website change.
