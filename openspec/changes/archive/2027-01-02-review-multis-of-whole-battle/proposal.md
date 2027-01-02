# Proposal

## Why

Admins transcribe a battle by hand, often over several visits, and review its multis when they are done. The review only has the lines changed since the editor was opened, so it can start at line 365 and skip everything transcribed before.

## What Changes

- Draft multis are made for the whole battle, from its first line, whenever it was transcribed. "Review multis (N)" counts all of them and is there as soon as the editor opens.
- The Save button still opens the review only when the lines changed in this visit have drafts, and the review it opens has the whole battle.
- What was approved, left out or discarded in this visit does not come back.
- Find multis with selected lines still reviews those lines alone; the other drafts keep waiting.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: which lines are drafted, and what the review shows.

## Impact

- `apps/admin/src/pages/Verses`: `hooks/useDraftMultis.ts`, `BattleVersesPage.tsx`, `components/ReviewMultisModal.tsx`, tests, `CLAUDE.md` and the changelog.
- No database, website or mobile app change, and no new dependency.
