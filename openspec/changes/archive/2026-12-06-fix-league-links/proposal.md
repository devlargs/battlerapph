# Proposal

## Why

The `/stats` Leagues leaderboard and league highlight chips in watch mode link to `/leagues/<slug>`, but the site has no `/leagues` route, so every one of those links is a 404 for visitors and a dead internal link for crawlers (issue #23).

## What Changes

- League entries in the `/stats` reference leaderboards link to the events list filtered by that league (`/events?league=<leagueId>`) instead of `/leagues/<slug>`.
- League highlight chips in watch mode link to the same filtered events list.
- A league with no id renders as plain text (no link).
- This matches the existing league link on the battle page, which already goes to `/events?league=<leagueId>`.
- No league detail page is added; that can come later with its own RPC and route.

## Capabilities

### New Capabilities

### Modified Capabilities
- `reference-leaderboards`: league entries get a defined link target (the league-filtered events list).
- `battle-watch-mode`: league reference chips get a defined link target (the league-filtered events list).

## Impact

- `apps/web/src/components/ReferenceStats.tsx` (leaderboard entry links)
- `apps/web/src/lib/battle-lyrics/references.ts` (`leagueHref`, used by the watch-mode reference chips)
- New vitest tests in `apps/web/src/lib/`
- No database, RPC or migration changes.
