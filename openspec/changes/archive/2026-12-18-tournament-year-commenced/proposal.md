# Proposal

## Why

A tournament such as Isabuhay runs all year, so admins want to record when it commenced. A specific day does not fit a year-long tournament, so the commencement is a year.

## What Changes

- Tournaments get an optional **year commenced** (for example 2026), stored on the tournament.
- The admin tournament form takes the year (create and edit); the Tournaments list shows it in a Commenced column and the bracket page shows it under the title.
- The website shows "Commenced 2026" on the tournament list and a Commenced fact on the tournament page. The existing event-derived dates stay as they are.

## Capabilities

### New Capabilities

### Modified Capabilities
- `tournament-brackets`: the tournament form takes an optional year commenced; the list and bracket page show it.
- `tournament-pages`: the tournament list and tournament page show the year commenced.

## Impact

- New migration adding `tournaments.year_commenced` and returning `yearCommenced` from `web_tournaments` and `web_tournament_detail`; a migration check in `tools/src/migration-checks/tournaments.mjs`.
- Admin: `src/api/tournaments.ts`, `src/types/database.ts`, tournament form, table, store and bracket page.
- `packages/data` tournament types; web `Tournaments.tsx` and `TournamentDetail.tsx`.
- CHANGELOGs for admin, web and supabase.
