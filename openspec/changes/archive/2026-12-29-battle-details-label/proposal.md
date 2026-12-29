# Proposal

## Why

The "Counted" date in a battle's video facts means little to visitors and adds noise. "Battle facts" is also a less natural name for the section than "Battle details".

## What Changes

- The Video group no longer shows the "Counted" row. Views and likes stay, and are still recounted on visit.
- The section heading "Battle facts" becomes "Battle details".
- Out of scope: the admin console's "Battle facts correction" wording, the stored feedback field `facts` and code names.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `battle-detail`: the facts panel is headed "Battle details" and no longer shows when the counts were taken

## Impact

- `apps/web`: `BattleFacts.tsx`, `lib/battle-facts.ts` and its tests, `CLAUDE.md`, `CHANGELOG.md`
- No migration, dependency or environment variable
