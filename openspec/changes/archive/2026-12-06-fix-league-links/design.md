# Design

## Context

There is no `/leagues` route. `/events` already accepts a `league` search parameter (a league id), filters by it, and the battle page links its league name there. `/battles` does not read a league filter.

## Goals / Non-Goals

**Goals:**
- Every league link on the site resolves to an existing route.

**Non-Goals:**
- A league detail page or `web_league_detail` RPC.

## Decisions

- **Target `/events?league=<id>`.** It exists, is server-rendered and is what the battle page already uses. Rejected: `/battles?league=<id>`, because the battles page ignores that parameter; plain text, because a working filtered list is more useful than no link.
- **Use the league id, never the slug.** The events filter matches on id. The slug fields stay in the data but are not used for league links.
- **One shared helper.** A `leagueEventsHref(leagueId)` in `apps/web/src/lib/` builds the URL for both the leaderboard and the reference chips, so they can't drift apart, and is unit-tested. `entryHref` moves out of the component into a testable module.

## Risks / Trade-offs

- [A league with no events shows an empty events list] → acceptable; leaderboard leagues are referenced from battles, which belong to events.
