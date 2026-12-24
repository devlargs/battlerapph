# Design

## Context

See proposal.md for motivation. `web_search_battles` ranks every battle on each call, then takes a slice. Pages are cached for 15 minutes per query string. The page-20 limit came from #14, which bounds the work a visitor can cause.

## Goals / Non-Goals

**Goals:** any list page within 3 clicks of `/battles` however large the archive gets; one address per year page.

**Non-Goals:** changing how battles are ranked or how the search function pages.

## Decisions

- **Raise the limit to page 500, and index by real total.** Offsets 0, 456, 696 and 1,320 all took 0.32 to 0.38 s in most runs, so depth is not the cost. A cap stays so invented page numbers above it cost no query. A page past the last real one is `noindex`. When the count is unknown because the read failed, the page stays indexable, so a short outage is not cached as `noindex`.
- **"All pages" as a native `<details>`.** A window around the current page plus first and last needs many clicks to reach the middle of 57 pages. Spaced jump links were simulated: every layout with up to 13 cells broke the 3-click limit at 63 pages or fewer. A `<details>` needs no script, keeps the bar short on phones and makes every page one click away. It appears only when the bar leaves pages out.
- **`/battles?year=2019`, not `/battles/year/2019`.** The mobile app claims `/battles/*` links as battle pages, so the path form would open the app on a missing battle. With `year` set, the other settings reset to their defaults, so each year has one address.
- **A year is one page, grouped by event.** The fullest year has 132 battles; as text rows that is a light page, and splitting it would bring the depth back.
- **Two small functions.** `web_battle_years` returns year, count and latest update (for the links and the sitemap); `web_year_battles` returns the rows. `web_search_battles` caps at 100 rows and carries pictures the year page does not use.
- **Only page 1 of the latest order is indexed.** Its later pages repeat the archive in another order, so they are `noindex, follow`.

## Risks / Trade-offs

- [The website is deployed before the migration] → The migration is applied first; the year links are simply left out if their read fails.
- [Battles whose event has no date are on no year page] → None today; they remain on the numbered list.
- [More pages rendered per crawl] → Each is cached for 15 minutes and costs the same as page 1.

## Migration Plan

Apply the migration, then deploy the website. Rollback is reverting the website; the functions can stay.
