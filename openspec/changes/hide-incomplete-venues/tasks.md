# Tasks

## 1. Migration

- [ ] 1.1 Add a migration recreating `web_locations`, `web_top_locations`, `web_location_detail`, `web_sitemap_rows`, `web_site_stats`, `web_event_detail`, `web_event_hit`, `web_battle_card`, `web_battle_detail`, `web_emcee_latest_events` and `web_tournament_venues` from their latest definitions with incomplete venues filtered out
- [ ] 1.2 Add `tools/src/migration-checks/hide-incomplete-venues.mjs`: with one complete and one incomplete venue each holding an event and battle, assert the list, top venues, detail (null), sitemap rows, site stats, event detail, event hit, battle card, battle detail and emcee latest events leave out only the incomplete one (verify: `npm run test -w battlerapph-tools`)

## 2. Release

- [ ] 2.1 Add an `## [Unreleased]` line to `supabase/CHANGELOG.md`
- [ ] 2.2 `npm run test` and `npm run typecheck` pass at the root; apply the migration to the remote project with `npx supabase db push`
