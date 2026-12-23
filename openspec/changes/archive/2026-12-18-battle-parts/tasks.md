# Tasks

## 1. Database

- [x] 1.1 Add `battles.part_of` / `part_number` with checks, a unique part-number index and select grants for anon and authenticated
- [x] 1.2 Add the `battles_check_part` trigger (same event, dated event, no chains, no moving a main battle with parts) and the `battle_emcees` winner guard for parts
- [x] 1.3 Let `save_battle` take `part_of` / `part_number` and require no winners for a part
- [x] 1.4 Leave parts out of `battle_records`
- [x] 1.5 Add part fields, main-battle winners and totalled views to `web_battle_card` and `web_battle_hit`; show each video's own views in `web_battle_detail`
- [x] 1.6 Leave parts out of `web_emcee_battles`, `web_event_battles`, `web_recent_battles`, `web_search_battles` and the `web_site_stats` battle count
- [x] 1.7 Backfill links for the early split uploads (same base name, event, event date and emcees)
- [x] 1.8 Add `tools/src/migration-checks/battle-parts.mjs` (pair counts once, wrong event, undated event, chain, winner on a part, rematch not linked, totalled views)

## 2. Shared data and web

- [x] 2.1 Add `partNumber`, `partOf` and `parts` to the battle types in `packages/data`
- [x] 2.2 Show Part 1 / Part 2 navigation on the battle page

## 3. Admin

- [x] 3.1 Map `part_of` / `part_number` in `src/types/database.ts` and `src/api/battles.ts`; skip parts in the "No winner yet" filter
- [x] 3.2 Add "Part of" and part number to the battle form and hide winners for parts
- [x] 3.3 Add `battle_part_*` messages to `handleApiError`

## 4. Ship

- [x] 4.1 Add CHANGELOG lines (supabase, web, admin)
- [x] 4.2 Run `npm run test` and `npm run typecheck`
- [x] 4.3 Apply the migration to the hosted Supabase project and verify the 11 links

## Workflow follow-up

- Archive the change with `/openspec-archive` and commit to `staging` locally
