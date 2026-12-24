# Design

## Context

Detail pages share one shape: a `web_*_detail` SQL function taking an id or slug (current or former), query options in `packages/data`, a route loader that answers 404 or a 301 for a former slug, and a component. The league page follows it. See `proposal.md` for the motivation.

## Decisions

- **One function for the page.** `web_league_detail(p_handle)` returns the league, its founders' names, counts, the 6 most watched battles and the 6 latest events. One request renders everything but tournaments, and output stays bounded. Tournaments reuse `web_tournaments(p_league_id)`, which already returns champions. Alternative: separate calls to the two search functions; rejected, since the counts need a new function anyway.
- **Counts follow the site's rules.** A battle in parts counts once and its views are summed, as in the battles list. Emcees are distinct participants of the league's battles.
- **Rename in the migration.** `update ... where name = 'Fliptop'` is reviewable, replayable and a no-op elsewhere. The slug trigger yields the same `fliptop`, which the FlipTop record functions match on, so records do not change.
- **Slugs in list rows.** Battle, event and tournament rows gain `leagueSlug` so links point straight at the canonical address. `leaguePath` falls back to the id, which also resolves.
- **Mobile keeps its link.** `resolveReferenceHref` is shared and the app has no league screen. It takes an optional league link builder: the default is the league page, and the app passes `leagueEventsHref`.
- **Champions respect "hide results".** The tournaments section uses the same setting as `/tournaments`.
- **"All events" on the league page** links to `/events?league=<id>`: a useful filtered list that is indexable by its canonical `/events`, not `noindex`. "All battles" and "All tournaments" go to the unfiltered lists because a filtered tournaments list is `noindex`.
- **Visual design** keeps the site's existing system (tokens, `strap`, `section-head`, `fixture`); nothing new is introduced.

## Risks

- Cached pages keep the old name and links until the 15-minute cache expires. Accepted.
- A web build deployed before the migration would fail on the sitemap's `leagues` kind; the migration is applied first and is additive, so the live site keeps working with it.
