# Proposal

## Why

The review says "rhymes with" for every draft that matches by vowels. Measured on the lyrics of 70 battles, a third to three quarters of such matches are luck, so an admin has to check each one. Admins want to approve everything marked "rhymes with" in one click, and need to be at least 95% sure that it is true.

## What Changes

- "Rhymes with" is said only of line endings whose match is at least 95% certain. Everything else says "may rhyme with".
- **Approve all “rhymes with” (N)** approves all of those at once. The review stays open with the rest.
- Only what is marked "rhymes with" starts ticked. Ticking others adds an **Approve N ticked** button.
- Approving no longer closes the review or drops what was not ticked. Discard all does that.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: when a rhyme is called certain, what starts ticked, and approving many at once.

## Impact

- `apps/admin/src/pages/Verses`: `lib/find-multis.ts`, `hooks/useDraftMultis.ts`, `BattleVersesPage.tsx`, the review components, tests, `CLAUDE.md` and the changelog.
- The same drafts are found as before. No database, website or mobile app change, and no new dependency.
