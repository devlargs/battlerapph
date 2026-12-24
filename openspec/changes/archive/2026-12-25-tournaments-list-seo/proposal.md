# Proposal

## Why

Issue #48: search results for the tournaments follow a hand-set "Complete" flag that disagrees with the brackets. Isabuhay 2020, 2021 and 2024 have a champion but read "Ongoing", so their descriptions name nobody; Isabuhay 2026 reads "Complete" with an empty bracket. "List of Isabuhay champions" has no page that answers it, the shared picture is the generic site image, and the structured data lists addresses without names.

## What Changes

- A tournament whose final has a winner is complete: the database keeps the flag in step with the bracket. The four wrong flags are corrected.
- Gubat 10 gets its real date, 14 May 2022 (recorded as 2021), so Isabuhay 2022 runs May to December 2022 and is listed before 2021.
- Descriptions name a champion whenever one is recorded.
- `/tournaments` opens with a server-rendered table of champions: year, tournament, champion, runner-up, each linked. It follows Hide results.
- The page's shared picture is tournament art, with its size.
- The list's structured data names each tournament.
- The page's title and description are built from the tournaments present.

Already done: pictures have alternative text (#34). Out of scope: re-hosting emcee pictures (#34), filling in the Isabuhay 2026 bracket, and Isabuhay 2020's dates, which are right (the season ran from August 2020 to December 2021).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tournament-pages`: champions table; how the list is ordered stays the same.
- `seo-and-sitemap`: tournaments list title, description, picture and structured data.
- `tournament-brackets`: the Complete switch follows the final's winner.

## Impact

- `supabase`: one migration (triggers, runner-up in `web_tournaments`, data corrections, picture sizes) with checks.
- `packages/data`: `TournamentHit.runnerUp`.
- `apps/web`: tournaments route and page, SEO helpers.
- `apps/admin`: the Complete switch's help text.
- No new dependency or environment variable.
