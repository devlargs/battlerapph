# Proposal

## Why

Leagues run single-elimination tournaments (FlipTop's Isabuhay is the main one: 16 emcees, Elimination → Quarterfinals → Semifinals → Finals), and the battles of one tournament are spread across many events over months. Today the console only knows separate battles, so there is no way to record who was drawn against whom, which battle settled each match, who advanced, and who became champion.

## What Changes

- New **Tournaments** page in the admin console (nav item and `/admin/tournaments`): list, search, create, edit and (superadmin) delete tournaments.
- A tournament has a name, a league, a format (1 on 1 or 2 on 2), a bracket size (4, 8, 16 or 32 entrants), an optional picture (the poster) and a Complete switch. Format and bracket size are fixed after creation.
- A bracket page per tournament (`/admin/tournaments/:id`) laid out like the poster: one column per round, named from the end (Finals, Semifinals, Quarterfinals, then "Elimination" for the opening round, or "Round of N" for earlier rounds of a 32-entrant bracket).
- The admin fills the opening round with entrants (one emcee per side for 1 on 1, a team of two for 2 on 2). A side can stay empty (shown as "?") until it is announced.
- For each match the admin can **bind a battle** (an existing battle of the tournament's format whose emcees are exactly the two sides) and **bind a winner** (pick a side). The winner moves into the next round's match automatically, until the final's winner is shown as **Champion**.
- A winner can be set before the battle's video is uploaded; when a bound battle has a recorded result, the winner must match it, and binding such a battle fills the winner in.
- A match cannot be changed while the match it feeds already has a battle or winner (clear later rounds first), so the bracket never shows a winner who did not advance.
- New Supabase tables, rules and RPCs for tournaments, entrants and matches, readable by anyone and writable by admins, like the other content tables.
- Out of scope: showing tournaments on the public website or the mobile app, byes, double elimination, 3v3/5v5/Royal Rumble brackets.

## Capabilities

### New Capabilities
- `tournament-brackets`: admin management of single-elimination tournaments: tournament details, opening-round entrants, binding battles and winners to matches, advancing winners and the champion.

### Modified Capabilities
<!-- None: battles keep their current rules; a tournament only points at them. -->

## Impact

- `supabase/supabase/migrations`: new migration with `tournaments`, `tournament_entrants`, `tournament_matches`, triggers, RLS and RPCs (`set_tournament_entrants`, `set_tournament_match`); a matching check in `tools/src/migration-checks/`. Applied to the remote Supabase project.
- `apps/admin`: `src/api/tournaments.ts`, `src/types/database.ts`, `src/pages/Tournaments` (list, form drawer, bracket page), `Router.tsx`, `NavBar.tsx`, `handleApiError` messages, tests, `CHANGELOG.md`.
- `supabase/CHANGELOG.md` entry. No new dependencies or environment variables. Website and `packages/data` untouched.
