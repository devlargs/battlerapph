# Design

## Context

`web_search_events` sorts by date or name. The event page already loads every battle of the event, and each battle's `youtubeViews` already adds up its parts (`web_battle_group_views`).

## Decisions

- **Add `views_desc` to `web_search_events`**, the name `web_search_emcees` uses. The signature does not change, so `create or replace` is enough and older clients keep working. An unknown sort already falls back to newest first.
- **Views come from main battles and their parts**, the battles the event page lists, so the card and the page show the same number. The sum for every match is only computed under `views_desc`; other sorts compute it for the page's rows only.
- **Every hit carries `totalViews`**, but the card shows it only under "Most viewed", where it explains the order. Cards stay compact elsewhere.
- **The event page adds up the battles it has loaded** instead of calling the database again. It cannot disagree with the rows below it.
- **The facts become two rows of two.** Four across does not fit a total such as 12,345,678 beside the poster, and the venue name gets more room.
- **`/events?sort=views_desc` stays `noindex`**, like every other non-default sort.

## Risks

- An event whose battles have no counted views sorts last, newest first, and its page says "None yet".
