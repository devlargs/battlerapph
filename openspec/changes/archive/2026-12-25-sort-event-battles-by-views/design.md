# Design

## Context

`web_event_battles` returns an event's battles by name, with `youtubeViews` already totalled across a battle's parts. The event page, the battle page's "More from the event" and the mobile app all read it.

## Decisions

- **Order in `@battlerapph/data`, not in SQL.** Changing the function would also reorder "More from the event" on battle pages. An event's card is small and always loaded whole, so sorting it on the client costs nothing.
- **One helper for page, loader and app.** The served page, its structured data and the app cannot drift apart.
- **Ties keep the incoming order.** The sort is stable and the rows arrive by name. Missing views count as 0, so those battles come last.

## Risks

- View counts are refreshed over time, so a battle's position number can change between visits. The number is a position in the list, not a bout number.
