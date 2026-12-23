# Proposal

## Why

"Most recent" on the battles list orders battles by when they were last edited, so a fix to an old battle's lyrics pushes it to the top. Visitors expect "Most recent" to mean the battles that happened most recently.

## What Changes

- The `recent` sort of the battles search orders battles by their event's date, newest first. Battles whose event has no date come after dated ones.
- Battles on the same event date keep the existing tie-breakers (more views first, then id).
- Search relevance still ranks first; the event date only orders battles within a relevance rank.
- Applies everywhere the battles search is used: the web battles page and the mobile app's battles list.

## Capabilities

### New Capabilities

### Modified Capabilities
- `battle-browsing`: the "Matching and ranking" requirement changes `recent` from last update to event date.

## Impact

- New Supabase migration replacing `public.web_search_battles` (same signature and output).
- Migration check in `tools/src/migration-checks/web.mjs` covering the new order.
- `supabase/CHANGELOG.md` and `apps/web/CHANGELOG.md` entries. No client code changes.
