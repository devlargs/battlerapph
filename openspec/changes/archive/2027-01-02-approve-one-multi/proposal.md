# Proposal

## Why

A review of a whole battle has hundreds of draft multis and only one way to approve them: all ticked ones at the end, which also closes the review. An admin who is sure about one multi cannot save it and go on. The One by one view was tried and is not wanted.

## What Changes

- Every multi in the review gets an **Approve** button. It saves that multi at once, together with the multis it rhymes with, and takes them out of the list. The review stays open.
- Pointing at Approve highlights everything it will approve.
- The review shows whether the approved multis are saved.
- The One by one view and its switch are removed. The review always lists each line once.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: approving one multi, and a single view of the review.

## Impact

- `apps/admin/src/pages/Verses`: `hooks/useDraftMultis.ts`, `BattleVersesPage.tsx`, `components/ReviewMultisModal.tsx`, `components/ReviewMultisList.tsx`, styles, tests, `CLAUDE.md` and the changelog.
- No database, website or mobile app change, and no new dependency.
