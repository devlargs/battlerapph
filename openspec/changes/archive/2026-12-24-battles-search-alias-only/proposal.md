# Proposal

## Why

Searching `/battles` for an emcee alias also lists battles that only mention that alias in their lyrics. Searching `skarm` lists Zaito vs Charron and Zaito vs Daddie Joe D under sKarm's own battles, and visitors read that as a bad result. The battles list should only show battles whose own details match the query.

## What Changes

- **BREAKING (behavior)**: the `/battles` filter no longer matches on verse text. A battle matches only on its name, slug, YouTube id, hashtags, participant aliases, or close spellings of its name or an alias.
- The "Verse text matching" requirement is removed from `battle-browsing`. Finding a line by its words stays with site search (omnisearch verse results and the line search page), which this change does not touch.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `battle-browsing`: "Matching and ranking" drops verse text from what a battle matches on; "Verse text matching" is removed.

## Impact

- New migration replacing `public.web_search_battles` without the lyric-word lookup.
- Migration checks in `tools/src/migration-checks/` that expect `web_search_battles` to find a battle by its lyrics (`web.mjs`, `lyric-reads.mjs`, `battle-lines-storage.mjs`, `site-search.mjs`) change to expect no lyric-only hits.
- No web, admin or `packages/data` code changes: the RPC's arguments and result shape stay the same.
