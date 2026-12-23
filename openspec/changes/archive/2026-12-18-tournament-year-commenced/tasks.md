# Tasks

## 1. Database

- [x] 1.1 Migration: add `tournaments.year_commenced smallint` (null, 1990–2100) and return `yearCommenced` from `web_tournaments` and `web_tournament_detail`
- [x] 1.2 Migration check in `tools/src/migration-checks/tournaments.mjs`
- [x] 1.3 Apply the migration to the remote Supabase project

## 2. Admin

- [x] 2.1 `TournamentRow`, `Tournament`, `TournamentInput` and save carry the year commenced
- [x] 2.2 Form: clearable year picker on create and update; store and table pass it; Commenced column
- [x] 2.3 Bracket page shows "Commenced <year>" when set
- [x] 2.4 Form test covers saving the year

## 3. Website

- [x] 3.1 `TournamentHit` and `TournamentDetail` gain `yearCommenced`
- [x] 3.2 List row shows "Commenced <year>"; tournament page shows a Commenced fact

## 4. Wrap up

- [x] 4.1 CHANGELOG lines for admin, web and supabase
- [x] 4.2 `npm run test` and `npm run typecheck` pass
