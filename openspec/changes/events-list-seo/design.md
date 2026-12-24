# Design

## Context

See proposal.md for motivation. On 2026-12-25 there are 189 events, all dated, in 17 years (2010 to 2026) with at most 20 in a year, so each year fits on one page today.

## Goals / Non-Goals

**Goals:** one address per year; year links in the server HTML without slowing the list.

**Non-Goals:** series pages, combining a year with a league, and years in the mobile app.

## Decisions

- **`?year=` on the existing list, 24 per page.** It reuses the list's cards, paging and indexing rules. `/events/2019` would clash with event slugs and the mobile app's `/events/*` links.
- **A year resets the query, league and sort**, as `letter` does on emcees, so each year has one address.
- **`web_search_events` is dropped and recreated with a seventh, optional parameter.** `create or replace` would leave two overloads that existing calls cannot choose between. Existing callers, including the search box, keep working through the default.
- **Years follow Philippine time**, like `web_battle_years` and the dates on the cards. The year range in the description comes from the same list of years.
- **Filtered views name their own address.** A page that is `noindex` and canonical to `/events` sends two conflicting signals; this follows the emcee sorts.
- **The year links are a compact strip above the filters' results**, like the emcee letters, not the larger block battles shows below its list: the issue asks for them at the top.

## Risks / Trade-offs

- [The website is deployed before the migration] → The migration is applied first.
- [Year pages repeat events from the numbered pages] → Each has its own title, description and heading.

## Migration Plan

Apply the migration, then deploy the website. Rollback is reverting the website; the new function signature serves the old build too.
