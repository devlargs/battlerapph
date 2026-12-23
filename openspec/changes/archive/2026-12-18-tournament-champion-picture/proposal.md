# Proposal

## Why

On the website a tournament's champion is shown as a trophy and a name only. Visitors recognise emcees by their face, so the champion should carry their picture.

## What Changes

- The website's tournament list, tournament page header and the bracket's champion slot show the champion's picture (each emcee's picture for a 2v2 champion) next to their name, with a placeholder when an emcee has no picture.
- While results are hidden no picture is shown, only "Hidden".
- `web_tournament_champion` (used by `web_tournaments`) returns each champion emcee's `image`; `web_tournament_detail` returns `image` on its `emcees`.

## Capabilities

### New Capabilities

### Modified Capabilities
- `tournament-pages`: the champion is shown with their picture in the list and on the tournament page.

## Impact

- New migration redefining `web_tournament_champion` and `web_tournament_detail`, with a check in `tools/src/migration-checks/tournaments.mjs`.
- `@battlerapph/data`: `TournamentEmcee` gains `image: string | null`.
- `apps/web`: `Tournaments.tsx`, `TournamentDetail.tsx`, `tournament/Bracket.tsx`, a shared champion component, `lib/tournament-view.ts`.
