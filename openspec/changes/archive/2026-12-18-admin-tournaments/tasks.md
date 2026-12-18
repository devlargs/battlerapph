# Tasks

## 1. Database

- [x] 1.1 Write `supabase/supabase/migrations/20261218000800_tournaments.sql`: `tournaments` (with slug/audit triggers, name trim + case-insensitive unique index, `type`/`size` checks and the fixed-after-create trigger), `tournament_matches` (pre-created by an after-insert trigger), `tournament_entrants`, RLS (public read; admin write on `tournaments`, superadmin delete; no client writes on matches/entrants) and grants; verify `npm run test -w battlerapph-tools` replays it
- [x] 1.2 Add `tournament_side_emcees` and the `set_tournament_match` RPC with every `tournament_*` error from design.md; verify by the check in 1.3
- [x] 1.3 Add `tools/src/migration-checks/tournaments.mjs` covering each spec scenario (bracket created per size, fixed format/size, duplicate name, side size, duplicate emcee, sides unknown, battle type/promo/part/mismatch/taken, winner from battle result, winner mismatch, advancement, locked match, cascade delete keeps battles, anon/admin/superadmin access); verify `npm run test` passes
- [x] 1.4 Add a `supabase/CHANGELOG.md` `[Unreleased]` line; apply the migration to the remote project with the Supabase CLI and verify `supabase migration list` shows it remote

## 2. Admin data layer

- [x] 2.1 Add the three row types to `apps/admin/src/types/database.ts` and create `src/api/tournaments.ts` (types, mappers, `tournamentKeys`, list/bracket fetches, save/delete, `saveTournamentMatch`, `fetchTournamentBattleOptions` with the exact-emcee-set filter); verify `npm run typecheck -w battlerapph-admin`
- [x] 2.2 Add `src/pages/Tournaments/lib/bracket.ts` (round names, side resolution, champion, locked, battle-result side) with `bracket.test.ts` covering the spec's round-name, advancement, champion and mismatch scenarios; verify `npx vitest run` in `apps/admin`
- [x] 2.3 Map every `tournament_*` error key in `src/utils/handleApiError.ts`; verify with a unit test for one key

## 3. Admin pages

- [x] 3.1 Build `pages/Tournaments/index.tsx` with the list table (search, league, format, size, champion, picture, row opens bracket) and `TournamentFormDrawer` (create vs edit fields, superadmin-only delete with confirm); add a form test that edit hides format and size
- [x] 3.2 Build `TournamentBracketPage` at `/admin/tournaments/:tournamentId` (round columns, sides or "?", battle name, winner mark, champion, result-mismatch badge) and `MatchModal` (opening-round emcee pickers, battle select, winner control, read-only when locked); add a test that a locked match opens read-only
- [x] 3.3 Add the route in `Router.tsx` and the "Tournaments" nav item after Battles; verify the NavBar test still passes
- [x] 3.4 Add `apps/admin/CHANGELOG.md` `[Unreleased]` line and a short Tournaments note in `apps/admin/CLAUDE.md` (RPC name, sides derived from winners)

## 4. Integration

- [x] 4.1 Run `npm run test` and `npm run typecheck` from the root; both pass
- [x] 4.2 Against the remote project, create a 16-entrant test tournament, fill an opening match, bind a battle, set winners through to a champion, then delete it; confirm each step in the console (or report what could not be checked)

## Workflow follow-up

- Archive the change with `/openspec-archive` once verified, then commit to `staging` locally (no push).
