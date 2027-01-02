# Proposal

## Why

Draft multis are only looked for at the end of a line. Emcees also rhyme at the start and in the middle, often several times in one line: "O forget the doobie, ifliflex mabuti, until best pa huli, … threat sa Loonie" has four multis and the finder offers one at most.

## What Changes

- Draft multis are found anywhere in a line: start, middle and end. A line can have several drafts.
- A line is also compared with itself, so rhymes inside one line are found.
- Matches inside a phrase must be longer than matches where a phrase ends, because most short ones are chance.
- The review lists each draft on its own row and says when it rhymes within its own line.
- Leaving out one draft no longer hides other multis of the same line.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: which parts of a line make a draft, how several drafts on a line are reviewed, and what leaving one out does.

## Impact

- `apps/admin/src/pages/Verses`: `lib/find-multis.ts`, `hooks/useDraftMultis.ts`, `components/ReviewMultisModal.tsx`, their tests, `CLAUDE.md` and the changelog.
- No database, website or mobile app change, and no new dependency.
