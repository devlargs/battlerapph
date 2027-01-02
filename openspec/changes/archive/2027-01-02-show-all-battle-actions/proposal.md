# Proposal

## Why

On the Battles page, Judging, Publish, Feature and Delete are hidden under
**More**, so common work takes an extra click and the row does not show what can
be done. The buttons that are visible look alike.

## What Changes

- The **More** menu is removed. Every action is a button in the row.
- **Edit verses** is renamed **Verses**.
- Each action has its own colour: Verses blue, Update yellow (as on the Events and
  Emcees lists), Judging cyan, Publish green, Unpublish gray, Feature purple,
  Delete red.
- Marking the verses complete or incomplete moves from the list to the verse
  editor, next to Save. The list still shows the **Complete** badge.

This replaces the spec's "More" menu, at the admin's request.

Out of scope: what each action does, its confirmation or window, and the
"Edit verses" links of the Judging window and the transcription queue.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-management`: the row's actions are all buttons, with new names and colours.
- `verse-editing`: verses are marked complete in the verse editor.

## Impact

- `apps/admin`: `BattleRowActions.tsx`, `BattleVersesPage.tsx`, the verses query
  in `src/api/battles.ts`, and their tests.
- Docs: `apps/admin/CLAUDE.md`, `apps/admin/CHANGELOG.md`.
- No migration, new dependency or website change.
