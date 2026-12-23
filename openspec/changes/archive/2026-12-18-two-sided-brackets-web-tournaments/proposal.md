# Proposal

## Why

The admin bracket draws every round as one column left to right, so a 16- or
32-entrant bracket is a tall list where it is hard to tell which half of the
draw a match belongs to, and the match form's "Side 1 / Side 2" does not say
where a side sits on screen. Tournament posters (FlipTop's Isabuhay) use a
two-sided bracket that meets at the championship in the middle; admins enter
from those posters, and visitors expect the same picture. The public website
also has no way to see tournaments at all.

## What Changes

- The admin bracket page draws a two-sided bracket: the first half of each
  round on the left flowing right, the second half on the right flowing left,
  the Finals in the centre, joined by connector lines, with "Left bracket" /
  "Right bracket" labels.
- The admin match form names the sides "Top" and "Bottom" (as drawn) and its
  title says which half, round and match it is.
- The website gets a `/tournaments` page listing every tournament with its
  league, format, size, dates and champion, filtered by league and by year.
- The website gets a `/tournaments/<slug or id>` page drawing the same
  two-sided bracket, linking emcees and bound battles, and hiding winners while
  Hide results is on.
- Tournaments are added to the header and footer navigation.
- The bracket rules (sides from feeders, round names, champion, left/right
  halves) move into `@battlerapph/utils` so admin, website and the mobile app
  share one copy.

## Capabilities

### New Capabilities
- `tournament-pages`: the public tournaments list and tournament bracket pages
  on the website.

### Modified Capabilities
- `tournament-brackets`: the bracket layout becomes two-sided and the match
  form names sides by position.
- `site-navigation`: header and footer link to Tournaments.
- `shared-utils`: adds the shared bracket helpers.

## Impact

- `apps/admin/src/pages/Tournaments` (bracket page, match modal, `lib/bracket`).
- `packages/utils` (new `bracket` module), `packages/data` (tournament queries,
  types, query options), `apps/web` (routes, components, navigation).
- New migration with `web_tournaments` and `web_tournament_detail` functions,
  plus a migration check.
- CHANGELOGs of admin, web and supabase.
