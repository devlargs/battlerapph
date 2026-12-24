# Proposal

## Why

Issue #49: tournament pages answer "isabuhay 2013 champion" and "isabuhay 2019 results" only through a drawing. The title says neither, no sentence says who won, all 15 or so battle links read "Watch battle", rounds are not headings, and search engines get breadcrumbs but nothing about the tournament.

## What Changes

- Title names the league, results and champion: "FlipTop Isabuhay 2013: Bracket, Results & Champion".
- A summary above the bracket says who won, who they beat in the final and who reached the semifinals. It follows Hide results.
- Each match's battle link reads the battle's name.
- Each round name is a heading.
- Structured data describes the tournament (dates, league, venues, every emcee) and lists its battles in bracket order.
- Links to the same league's previous and next tournament.

Already done: descriptions name every recorded champion (#48); the art and champion pictures have alternative text (#34). Out of scope: re-hosting emcee pictures (#34) and filling in the Isabuhay 2026 bracket.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tournament-pages`: summary, battle link names, round headings, previous and next tournament.
- `seo-and-sitemap`: tournament page title and structured data.

`tournament-brackets` covers the admin console only, so it does not change.

## Impact

- `supabase`: one migration adding venues, previous and next to `web_tournament_detail`, with checks.
- `packages/data`: three new fields on `TournamentDetail`.
- `apps/web`: tournament route, page, bracket and SEO helpers.
- No new dependency or environment variable.
