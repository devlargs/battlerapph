# Design

## Context

See proposal.md for motivation. The emcee page already loads every battle of the emcee with its opponents, event, league and venue name, but not the venue's address or the event's picture.

## Goals / Non-Goals

**Goals:** no added weight in the battle list; one source for the generated text.

**Non-Goals:** storing generated descriptions, or changing the mobile app.

## Decisions

- **The description is generated when the page is built, not stored.** Stored text would go stale with each new battle and would look like an editor's work in the admin console.
- **The record in it is the FlipTop 1v1 record, labelled.** That is the figure on the profile strip and in the current snippet. An unlabelled record would contradict the "Overall" record on the same page.
- **Most faced comes from the battles already loaded**, with the battle history's own opponent rules. Order: most battles, then most one-on-ones, then latest battle, then alias. Without the one-on-one step, one recent Royal Rumble would fill the list for emcees who never faced anyone twice.
- **The heading is "Most faced" only when someone was faced twice; otherwise "Opponents".**
- **Performed events come from a new small query, `web_emcee_latest_events`.** Adding the address and picture to every battle row would repeat them up to 100 times in the page. Events without a venue are skipped, because search engines require a location on an event.
- **A failed events query leaves the events out** instead of failing the page.
- **One shared date component** writes the visible text and the Philippine calendar day together, so they cannot disagree.

## Risks / Trade-offs

- [The website is deployed before the migration] → The page still works, without the event data. The migration is applied first anyway.
- [Google may suggest optional event fields such as `offers`] → Past events have no tickets to offer, so none is invented.
