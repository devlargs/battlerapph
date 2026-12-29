# Proposal

## Why

A league's page heads its top battles "Most watched battles", while the numbers beside them read "views" and the site's lists already sort by "Most viewed". One wording is clearer.

## What Changes

- The heading on a league's page reads "Most viewed battles"
- The `/leagues` introduction and search description say "most viewed battles" too
- Out of scope: the shorter "Most watched" heading on the website's and the mobile app's home pages, and which battles are listed

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `league-pages`: the league's top battles are headed "Most viewed battles"

## Impact

- `apps/web`: `LeagueDetail.tsx`, `Leagues.tsx`, `lib/seo/page-snippets.ts` and its test, `CHANGELOG.md`
- Search: same description length and league names; titles and addresses are unchanged
- No migration, dependency or environment variable
