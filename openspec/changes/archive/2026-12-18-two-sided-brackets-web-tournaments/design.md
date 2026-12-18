# Design

## Context

The admin bracket (`apps/admin/src/pages/Tournaments`) computes sides,
champion and locks in `lib/bracket.ts` and draws one column per round. The
schema (`20261218000800_tournaments.sql`) stores matches and opening-round
entrants; tournaments, matches and entrants are readable by anon. Tournaments
have no date of their own. The website reads only through `web_*` SQL
functions via `@battlerapph/data`.

## Goals / Non-Goals

**Goals:** one two-sided bracket shape on admin and web; one copy of the
bracket rules; a public list with league and year filters.

**Non-Goals:** tournaments in the sitemap or site search; a stored tournament
date column; editing anything from the website; paging the list (tournaments
are few).

## Decisions

- **Bracket rules move to `@battlerapph/utils` (`bracket.ts`).** Pure
  functions over `{round, position, battleId, winnerSide}` matches and
  `{emceeId, position, side, slot}` entrants: `roundCount`, `roundName`,
  `indexMatches`, `sideEmcees`, `matchSides`, `champion`, `nextMatch`,
  `isLocked`, `battleResultSide`, `disagreesWithBattle`, `sameEmcees`, plus new
  `bracketHalf(round, position, size)` → `'left' | 'right' | 'final'` and
  `bracketColumns(size)` giving, per side, the rounds and the match positions in
  each. Admin's `lib/bracket.ts` re-exports them and keeps the admin-only
  `teamSize`, `TOURNAMENT_TYPES`, `TOURNAMENT_SIZES`. The mobile app can reuse
  them. Alternative (copy into web) rejected: two copies drift.
- **Layout with CSS, not SVG.** Each side is a row of columns; each column is
  a flex column of equal-height slots (`justify-content: space-around`), so a
  match always sits vertically between the two matches feeding it. Connectors
  are drawn with borders on a per-pair wrapper: the pair of feeding matches is
  wrapped, a bracket-shaped border joins them on the inner edge, and a short
  horizontal line leads to the next column. The right side mirrors with
  `flex-direction: row-reverse` and mirrored borders. Works the same in Mantine
  (admin) and Tailwind (web) without a drawing library. The Finals column sits
  between the two semifinals and is vertically centred.
- **Admin match labels.** `MatchModal` uses "Top"/"Bottom" instead of
  "Side 1/2" and a title from `bracketHalf` + `roundName`.
- **Tournament dates are derived.** `web_tournaments` computes `startDate` /
  `endDate` as min/max `events.date` over battles bound to the tournament's
  matches. Year filter: `extract(year from start) <= y <= extract(year from
  end)`. Alternative (new `date` column entered in the admin) rejected: extra
  admin input that would drift from the battles; can be added later.
- **Two SQL functions, new migration.**
  - `web_tournaments(p_league_id text, p_year int)` → `{ hits, leagues, years }`;
    `hits` carry `_id, name, slug, image, type, size, isComplete, leagueId,
    leagueName, startDate, endDate, champion` (aliases, or null), sorted undated
    first then `startDate desc`, then name. `leagues`/`years` are computed over
    all tournaments so the dropdowns don't shrink as you filter.
  - `web_tournament_detail(p_slug_or_id text)` → the tournament fields plus
    `matches`, `entrants`, `emcees` (`_id, alias, slug` for every entrant) and
    `battles` (`_id, name, slug` for every bound battle), or null.
  Both `security invoker`, `stable`, granted to anon/authenticated. Champion
  in the list uses `tournament_side_emcees` for the final's winning side.
- **Data package.** `queries/tournaments.ts` (`fetchTournaments`,
  `fetchTournamentBySlugOrId`), `types/tournament.ts`,
  `query-options/tournaments.ts` (`tournamentsQueryOptions`,
  `tournamentDetailQueryOptions`), and `tournamentPath` in `links.ts`.
- **Web.** Routes `_app/tournaments/index.tsx` (search `league`, `year`,
  defaults stripped, SSR prefetch) and `_app/tournaments/$tournamentId.tsx`
  (loader → `notFound()` on null, canonical slug). Components
  `Tournaments.tsx`, `TournamentDetail.tsx`, `tournament/Bracket.tsx`. Hide
  results: the page builds a view where every match's `winnerSide` is null when
  hidden, so later sides fall back to "?" through the shared rules, and the
  champion shows "Hidden"; a reveal button flips a local state.

## Risks / Trade-offs

- [32-entrant bracket is wide (9 columns)] → horizontal scroll container on
  both apps; cards are compact.
- [Undated tournaments never match a year] → spec says so; they stay visible
  under "All years".
- [Moving bracket.ts could break admin tests] → admin keeps re-exporting the
  same names; its existing `bracket.test.ts` still runs against them.

## Migration Plan

Apply the new migration to the remote project before the web build that calls
it. Rollback: the functions are additive; dropping them is safe.
