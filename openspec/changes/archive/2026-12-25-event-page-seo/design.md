# Design

## Context

See proposal.md for motivation. On 2026-12-25 there are 189 events, all FlipTop and all dated, 13 dates shared by two or more events (day 1 and day 2). 181 have a picture: 139 addresses carry the size (`--w=640--h=960`), 42 do not, 13 of them landscape. `web_event_battles` already returns each battle's winners.

## Goals / Non-Goals

**Goals:** results in the server HTML without spoiling visitors who hide them; correct share cards for every poster.

**Non-Goals:** links within a series (Unibersikulo 6 to 8), renaming existing files, showing results in the mobile app.

## Decisions

- **Results are in the server HTML.** The issue leaves this open; battle and tournament descriptions already name winners, and "Ahon 16 results" is the search to answer.
- **The result replaces the emcee line of each row** instead of a second list of the same battles below the card. One line per battle, links kept.
- **Hidden before first paint.** The server cannot know the setting, so the inline script that sets the theme also marks `<html>` when the browser hides results, and CSS keeps the result lines invisible until the page takes over and shows the match-up. The mark follows the setting when it changes.
- **Neighbours come from one SQL function**, ordered by Philippine day, then name, then id, so day 1 leads to day 2. An event without a league is compared with other events without one.
- **The size travels in the picture's address.** Most files already do this. A width and height column would need the admin to keep it in step with the picture; the address cannot go stale. The 42 addresses without a size get it as a query (`?--w=716--h=428`), which storage ignores, so no file moves. Alternative: measuring on the server, a download per page view.
- **`summary` when the image is not wider than tall**, or its size is unknown. A square on the large card is cropped too.
- **Battles are an `ItemList`, not `subEvent`.** Every sub-event would need its own date and place to be valid.
- **The admin asks for the name before an upload.** Uploads happen at once, so without a name the file cannot be named after the record.

## Risks / Trade-offs

- [Winners show in search results' cached text] → Accepted; battle pages already do this.
- [The website is deployed before the migration] → The migration is applied first, and a failed neighbours call only leaves the links out.

## Migration Plan

Apply the migrations, then deploy. Rollback is reverting the apps; the function and the longer addresses are harmless.
