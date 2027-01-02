# Proposal

## Why

Most drafts in the review start unticked, and a battle can have hundreds. Ticking or unticking them one line at a time is slow.

## What Changes

- Above the list, the review says how many drafts are ticked and has **Select all** and **Deselect all**.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: ticking all drafts of the review at once.

## Impact

- `apps/admin/src/pages/Verses`: `components/ReviewMultisModal.tsx`, `components/ReviewMultisList.tsx`, `lib/find-multis.ts`, tests and the changelog. No other app, database or dependency change.
