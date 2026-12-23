# Tasks

## 1. Database

- [x] 1.1 Migration redefining `web_tournament_champion` and `web_tournament_detail` to include each emcee's `image`
- [x] 1.2 Check in `tools/src/migration-checks/tournaments.mjs` that champion and emcees carry `image`
- [x] 1.3 Apply the migration to the remote Supabase project

## 2. Data package

- [x] 2.1 Add `image: string | null` to `TournamentEmcee` and update tests/fixtures

## 3. Website

- [x] 3.1 `ChampionBadge` component showing each champion emcee's picture (placeholder when missing) and the name
- [x] 3.2 Use it in the tournament list (desktop and mobile), the tournament page's Champion fact and the bracket's champion slot; keep "Hidden"/"—" text-only
- [x] 3.3 CHANGELOG entry; typecheck and tests pass
