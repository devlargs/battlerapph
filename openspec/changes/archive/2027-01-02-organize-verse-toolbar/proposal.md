# Proposal

## Why

The verse editor's toolbar mixes what the list shows, the multi tools and the
editing buttons in two loose rows, with two buttons both called "Manage". In a
long battle, collapsing every speaker to see its outline takes one click per
speaker.

## What Changes

- The toolbar has two rows. The first is for editing: undo, redo, Add line,
  Generate verse range, then search and the tips at the right. The second is for
  the list: Collapse all, the columns to show, and the multi tools, with a
  divider between groups.
- The two "Manage" buttons become gear buttons named "Manage speakers" and
  "Manage rounds", each beside its switch.
- A new **Collapse all** button collapses every speaker's lines in the open tab,
  and becomes **Expand all** once they are all collapsed.

Out of scope: what the existing controls do, and the arrow on each speaker.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: collapsing and expanding all speakers at once; a grouped toolbar.

## Impact

- `apps/admin`: `BlocksSyncEditorWorkspace.tsx` and its CSS module,
  `GenerateVerseRange.tsx` (button size), `lib/speaker-runs.ts`, and tests.
- Docs: `apps/admin/CLAUDE.md`, `apps/admin/CHANGELOG.md`.
- No migration, new dependency or website change.
