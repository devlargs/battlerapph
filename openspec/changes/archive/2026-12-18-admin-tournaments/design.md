# Design

## Context

See proposal.md for the why and `specs/tournament-brackets/spec.md` for the rules. Constraints from the codebase: ids are `<prefix>_<uuid>` (`public.prefixed_id`), slugs and `created_by`/`updated_by` come from the shared `sync_slug`/`stamp_audit` triggers, content tables use the public-read / admin-write / superadmin-delete RLS pattern, and multi-row writes go through `security definer` RPCs that check `public.is_admin()` and raise `<key>: <sentence>` errors that `handleApiError` maps (see `save_battle`, `battles_check_part`). Admin components reach Supabase only through `src/api/<entity>.ts`.

## Goals / Non-Goals

**Goals:**
- One source of truth for a bracket in Postgres; every rule in the spec enforced by the database, the console only mirrors it for a good UI.
- One atomic save per match (sides, battle, winner together).

**Non-Goals:**
- Public website / mobile display, `packages/data` queries (a later change can read the same tables).
- Byes, seeding, third-place match, double elimination, formats other than 1v1 and 2v2.
- Keeping match winners in sync when a battle's winners are edited later (flagged in the UI instead; see Risks).

## Decisions

### Data model

```
tournaments          id 'trn_…', name (unique, trimmed), slug, league_id → leagues (restrict),
                     type battle_type check in (ONE_VS_ONE, TWO_VS_TWO), size smallint check in (4,8,16,32),
                     image, image_source, is_complete, audit columns
tournament_matches   tournament_id → tournaments (cascade), round smallint (1 = opening), position smallint (1..),
                     battle_id → battles unique, on delete set null, winner_side smallint check in (1,2) null,
                     pk (tournament_id, round, position)
tournament_entrants  tournament_id, position (opening match), side smallint (1,2), emcee_id → emcees (restrict),
                     slot smallint (order inside a team), pk (tournament_id, emcee_id)
```

- **Matches are pre-created**: an `after insert` trigger on `tournaments` inserts every match (size/2 in round 1, halving to 1). A trigger refuses changing `type` or `size` (`tournament_fixed`). Alternative (create matches lazily) was rejected: the bracket page and the "feeds" check are simpler with every row present.
- **Only opening-round sides are stored.** A later side is the winner of its feeder match: side `s` of `(round r, position p)` is the winning side of `(r-1, 2p-1)` for `s = 1` and `(r-1, 2p)` for `s = 2`. Storing later sides would duplicate data that can drift. A SQL function `tournament_side_emcees(tournament_id, round, position, side) returns text[]` resolves this recursively (at most 5 levels); the console has the same logic as a pure TS helper over the fetched rows.
- `pk (tournament_id, emcee_id)` on entrants enforces "an emcee enters once" (`tournament_emcee_duplicate`).
- `unique (battle_id)` on matches enforces "a battle is in at most one bracket" (`tournament_battle_taken`). `on delete set null` means deleting a battle just unbinds it; the winner stays.

### Writes

- `tournaments`: plain table writes from the console, standard content RLS (public read, admin insert/update, superadmin delete). Name uniqueness ignoring case uses a unique index on `lower(trim(name))` plus a trim trigger, raised as `tournament_name_taken`.
- `tournament_entrants` / `tournament_matches`: public read only; no client write policies. All writes go through one RPC:

  `set_tournament_match(p_tournament_id, p_round, p_position, p_side1 text[], p_side2 text[], p_battle_id text, p_winner_side smallint) returns void`, `security definer`, admin only. In order it:
  1. locks the match row; rejects (`tournament_match_locked`) any change if the next-round match it feeds has a battle or winner;
  2. round 1: validates side sizes (`tournament_side_size`: empty, or 1 emcee for 1v1 / 2 for 2v2) and replaces that match's entrants; if sides change while the match keeps a battle/winner it rejects (`tournament_match_decided`). Round > 1: sides must be null;
  3. battle/winner need both sides known (`tournament_sides_unknown`);
  4. battle: same type (`tournament_battle_type`), not promo (`tournament_battle_promo`), not a part (`tournament_battle_part`), emcee set equal to side1 ∪ side2 (`tournament_battle_mismatch`);
  5. if the battle has winners, they must all sit in one side; if `p_winner_side` is null it is set to that side, otherwise it must equal it (`tournament_winner_mismatch`).

  Alternative: separate RPCs for entrants, battle and winner. Rejected: the match modal saves all three at once and each RPC would repeat the lock/feeds checks.

### Admin console

- `src/api/tournaments.ts`: types, mappers, `tournamentKeys`, `fetchTournaments` (list with league name and champion), `fetchTournamentBracket(id)` (tournament + matches + entrants + bound battle names/winner ids + emcee aliases), `saveTournament`, `deleteTournament`, `saveTournamentMatch` (RPC), `fetchTournamentBattleOptions(emceeIds, type)` (battles containing those emcees via `battle_emcees`, filtered to the exact set, type, non-promo, non-part, unbound or bound to this match).
- `src/pages/Tournaments/lib/bracket.ts`: pure helpers (`roundName(round, rounds, size)`, `resolveSides`, `champion`, `isLocked`, `battleResultSide`) with unit tests; the list's champion uses the same helper.
- Pages: `Tournaments/index.tsx` (table + `TournamentFormDrawer`, same patterns as Events), `Tournaments/TournamentBracketPage.tsx` at `/admin/tournaments/:tournamentId`: columns per round (horizontal scroll, matches spaced with `justify-content: space-around` so each match lines up between its feeders), each match a card with both sides, the bound battle, a trophy on the winner and a warning badge when the battle's result disagrees. Clicking a match opens `MatchModal`: emcee pickers (opening round only, reusing `fetchEmceeOptions`), battle `Select` from `fetchTournamentBattleOptions`, winner `SegmentedControl` (Side 1 / Side 2 / None), Save. Locked matches open read-only with the reason.
- Nav item "Tournaments" (after Battles), route, `src/types/database.ts` rows, `handleApiError` sentences for every `tournament_*` key.

## Risks / Trade-offs

- [A bound battle's winners are edited later on the Battles page and contradict the bracket] → the bracket flags the match; the admin re-saves it. Enforcing it from `save_battle` would change battle-management rules for a rare case.
- [Recursive side resolution in SQL on every save] → at most 31 matches and 5 levels per tournament; negligible.
- [Bracket sizes outside 4–32 or byes] → out of scope; the check constraint can be widened later without data changes.

## Migration Plan

1. New migration `supabase/supabase/migrations/20261218000800_tournaments.sql` (tables, triggers, RLS, grants, RPC). Check `tools/src/migration-checks/tournaments.mjs` covers each spec rule through PGlite.
2. Apply to the remote project with the Supabase CLI (`supabase db push` from `supabase/`).
3. Ship the admin UI. Rollback: the tables are additive and unused by the website; drop them in a follow-up migration if needed.
