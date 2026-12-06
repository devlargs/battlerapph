# Tasks

## 1. League link helper

- [x] 1.1 Add `leagueEventsHref(leagueId)` in `apps/web/src/lib/league-links.ts` returning `/events?league=<encoded id>`; verify with `apps/web/src/lib/league-links.test.ts`.

## 2. Leaderboard links

- [x] 2.1 Move `entryHref` from `ReferenceStats.tsx` into `apps/web/src/lib/reference-leaderboard-links.ts`, sending league entries to `leagueEventsHref(leagueId)` (no link when there is no league id); verify with a test that league entries never produce a `/leagues` path and other entry kinds keep their links.

## 3. Watch-mode reference chips

- [x] 3.1 Change `leagueHref` in `apps/web/src/lib/battle-lyrics/references.ts` to use `leagueEventsHref`; verify with a `resolveReferenceHref` test for the battle's own league and another league.

## 4. Verification

- [x] 4.1 Run `npm run test`, `npm run typecheck`, `npm run lint` and `npm run build` from the root; all pass.
- [x] 4.2 Run the web dev server, open `/stats`, confirm league entries link to `/events?league=<id>` and that the target page loads filtered.

## Workflow follow-up

- Archive the change with `/openspec-archive`.
