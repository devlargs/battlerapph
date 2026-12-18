# Tasks

## 1. Shared bracket rules

- [x] 1.1 Add `packages/utils/src/bracket.ts` (moved rules plus `bracketHalf`, `bracketColumns`), export it, and add `src/__tests__/bracket.test.ts` covering sides from feeders, halves and the final; verify `npm run test -w @battlerapph/utils`
- [x] 1.2 Make `apps/admin/src/pages/Tournaments/lib/bracket.ts` re-export the shared rules and keep admin-only constants; verify the existing admin `bracket.test.ts` passes
- [x] 1.3 Document the bracket helpers in `packages/utils/CLAUDE.md`

## 2. Admin two-sided bracket

- [x] 2.1 Rewrite `TournamentBracketPage` to draw left side, Finals centre and mirrored right side with connector lines and side labels; verify in the typecheck and by rendering a 16-entrant bracket in a test
- [x] 2.2 Rename "Side 1/2" to "Top/Bottom" and title the match modal with half, round and match number; update `MatchModal.test.tsx` and verify it passes
- [x] 2.3 Add an admin CHANGELOG line and note the layout in `apps/admin/CLAUDE.md`

## 3. Database functions

- [x] 3.1 Add a migration with `web_tournaments(text, int)` and `web_tournament_detail(text)` granted to anon/authenticated
- [x] 3.2 Add checks in `tools/src/migration-checks/tournaments.mjs` for list fields, dates, champion, league/year filters and detail (including null for unknown); verify `npm run test -w battlerapph-tools`
- [x] 3.3 Add a supabase CHANGELOG line and apply the migration to the remote project; verify by calling both functions with the anon role

## 4. Data package

- [x] 4.1 Add tournament types, queries, query options and `tournamentPath`, exported from the index; add a test with a fake client; verify `npm run test -w @battlerapph/data` and its typecheck

## 5. Website

- [x] 5.1 Add `league`/`year` search parsing to `lib/list-search-params.ts` with tests
- [x] 5.2 Add `/tournaments` route and `Tournaments` component (filters, cards, empty state, hidden champion); verify with typecheck
- [x] 5.3 Add `/tournaments/$tournamentId` route and `TournamentDetail` with the two-sided `Bracket`, emcee and battle links, Hide results and reveal, SEO head and not-found
- [x] 5.4 Add Tournaments to the header and footer navigation
- [x] 5.5 Add a web CHANGELOG line; verify `npm run typecheck` and `npm run test` at the root

## Workflow follow-up

- Archive the change once implemented and verified.
- Commit to `staging` locally (no push).
