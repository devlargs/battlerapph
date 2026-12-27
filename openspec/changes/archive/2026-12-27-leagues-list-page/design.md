# Design

## Context

`/leagues/<slug>` exists; `/leagues` answers 404. The archive holds two leagues: FlipTop, with a description, links and a small wide logo (155 by 70), and Motus, with a large square logo and nothing else. `web_filter_leagues` returns names only, and `web_league_detail` returns one league with its top battles and events.

## Goals / Non-Goals

**Goals:** a list that reads well with two leagues and with twenty, and that looks finished for a league with few details.

**Non-Goals:** search, filters or paging; a header link; a leagues screen in the mobile app.

## Decisions

- **One new function, `web_leagues()`**, returning every league with its counts and first and last event year in one call. Calling `web_league_detail` per league would load battles and events the list does not show. Counting follows `web_league_detail`: a battle in parts counts once, an emcee counts once. Years follow the Philippine day, as venues do.
- **Most events first, then by name.** The archive's main league leads without a hand-kept order.
- **Full-width rows, not picture cards.** Two cards in a three or four column grid leave most of the page empty. A row has room for the logo, the description and the counts.
- **Logos sit whole inside a fixed box** (`object-contain`), so a wide logo and a square one line up and neither is cropped or stretched past its size.
- **The page uses the site's existing tokens, header pattern and row styles**; no new colours, fonts or motion.
- **Footer only.** The link is not added to the header, the mobile menu or the fallback pages. League breadcrumbs, the sitemap and `llms.txt` point at the list because each describes the site's structure.

## Risks / Trade-offs

- [The site calls a function that is not in the database yet] → push the migration before the site is deployed.
