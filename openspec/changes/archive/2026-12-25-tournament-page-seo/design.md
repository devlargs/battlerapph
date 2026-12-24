# Design

## Context

See proposal.md for motivation. `web_tournament_detail` returns dates but no venues, and Google needs a location to accept an event. The bracket is drawn in two halves, so each round before the final appears twice.

## Goals / Non-Goals

**Goals:** event data Google accepts, from recorded facts only; no extra request per page.

**Non-Goals:** showing venues on the page, changing the bracket's layout or zoom.

## Decisions

- **Venues, previous and next come with `web_tournament_detail`.** The page already loads it, and the fields are additive. Alternative: a separate neighbours function as for events, which costs a second request for two names.
- **`Event`, not `SportsEvent`.** Battle rap is a performance, and the site describes its events that way; entrants are `performer`. The champion is in the description, as schema.org has no field for an event's winner.
- **`location` is the list of venues**, in the order they were first used. A tournament with dates but no recorded venue gets the Philippines, which is true and keeps the event valid.
- **Battles as an `ItemList`, not `subEvent`.** Every sub-event would need its own date and place to pass validation; the battle pages already carry those.
- **No event data without dates**, since `startDate` is required and a guess would be wrong.
- **The summary is worked out in `lib/tournament-view.ts` from the bracket view**, so hiding results removes it the same way it hides the champion. Before scripts run it uses the `result-line` class.
- **Every round column is an `<h3>`**, with "left bracket" or "right bracket" for screen readers. Making only one half a heading would put the other half's matches under the wrong one.
- **The previous/next links reuse the event page's design**, moved to a shared component.

## Risks / Trade-offs

- [Battle names repeat the two sides above them] → The link stays small and muted, in the place "Watch battle" had.
- [Same-year tournaments of two series are mixed in one league] → Only Isabuhay exists today; the order is by league and year as the issue asks.

## Migration Plan

Apply the migration, then deploy the website. Rollback is reverting the website; the extra fields are harmless.
