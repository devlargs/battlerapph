# Proposal

## Why

The battle history on an emcee profile can only be narrowed by league. Visitors who want to see, say, only an emcee's dos por dos battles have to scan the whole list.

## What Changes

- Add a "Format" filter to the emcee profile's battle history, next to the League filter and Sort.
- It offers "All formats" (default) followed only by the formats the emcee has battled in (1v1, 2v2, 3v3, 5v5, Royal Rumble), in that order.
- It combines with the League filter; the "x of y" count reflects both. The empty state offers a reset to all leagues and formats.
- The filter is hidden when the emcee has battled in only one format.

## Capabilities

### New Capabilities

### Modified Capabilities
- `emcee-profiles`: the battle history gains a format filter.

## Impact

- `packages/data/src/queries/emcees.ts`: a helper listing the formats an emcee battled in (shared with the future mobile app), plus a test.
- `apps/web/src/components/EmceeDetail.tsx`: the new filter select and combined filtering.
- No database, migration or new dependency changes.
