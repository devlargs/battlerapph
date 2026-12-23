# Proposal

## Why

The emcee directory can only be sorted alphabetically, so there is no way to find the emcees fans watch most. Battles already carry YouTube view counts, and the emcee profile already shows each emcee's total views, so the directory can rank by the same number.

## What Changes

- Add a "Most viewed" option to the sort select on `/emcees` (web), stored in the URL as `sort=views_desc`.
- "Most viewed" orders emcees by the total YouTube views of all their battles (every part of a battle uploaded in parts counts), highest first; ties and emcees with no battles fall back to alias A → Z.
- With a filter query, search relevance still comes first, as it does for the alphabetical sorts.
- A new forward-only migration replaces `web_search_emcees` so it understands `views_desc`.

## Capabilities

### New Capabilities

### Modified Capabilities
- `emcee-profiles`: the "Emcee directory" requirement gains the `views_desc` "Most viewed" sort.

## Impact

- `supabase/supabase/migrations`: new migration replacing `public.web_search_emcees`; check in `tools/src/migration-checks`.
- `packages/data` (`EmceesSortOption`), `apps/web` (`list-search-params`, `Emcees.tsx` select, tests).
- No new dependencies or environment variables. Admin and mobile untouched.
