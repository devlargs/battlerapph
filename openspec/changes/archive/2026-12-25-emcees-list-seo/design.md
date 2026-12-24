# Design

## Context

See proposal.md for motivation. On 2026-12-25 there are 440 emcees under 23 letters (none under Q, U or X) and four aliases starting with a digit or symbol. The largest letter, S, has 42. Numbered pagination from #39 already puts every list page one click from `/emcees`.

## Goals / Non-Goals

**Goals:** one address per letter; records in server HTML without a second request.

**Non-Goals:** changing the default order, or adding letters to the mobile app.

## Decisions

- **`?letter=` on the existing list, 24 per page.** It reuses the list's paging, caching and indexing rules and does not grow without limit. The deepest emcee is letter → page → profile, 3 clicks.
- **A letter resets the query and sort, as `year` does on battles.** Each letter then has one address. Typing in the filter box or picking a sort returns to the whole list.
- **`other` for digits and symbols.** One bucket of four names is more useful than four one-card pages. The link reads "#".
- **`web_search_emcees` is dropped and recreated with a fifth, optional parameter.** Adding it with `create or replace` would leave two overloads that a four-argument call cannot choose between. Existing callers keep working because the new parameter has a default.
- **Record, battle count and hometown are added in `web_search_emcees`, not `web_emcee_hit`.** The search box also uses `web_emcee_hit` and does not show them. Wins and losses come from `emcee_records` and the battle count from the grouping already used for views, so both match the profile. That record counts FlipTop one-on-one battles only (`battle-records`), so the card labels it.
- **Most viewed gets its own address instead of becoming the default.** This follows `/battles?sort=recent`: page 1 is indexed, later pages are not. Z → A repeats the list in reverse, so it is `noindex, follow` now that a link exposes it.

## Risks / Trade-offs

- [The website is deployed before the migration] → The migration is applied first.
- [Letter pages repeat emcees from the numbered pages] → Each has its own title, description and heading.

## Migration Plan

Apply the migration, then deploy the website. Rollback is reverting the website; the new function signature serves the old build too.
