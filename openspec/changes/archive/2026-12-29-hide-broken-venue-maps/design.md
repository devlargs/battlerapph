# Design

## Context

The map is a cross-origin `<iframe>`: the page cannot read its status or content, and `onError` never fires for a frame that loads Google's error page. Checking all 74 stored embed addresses showed Google answers 400 for exactly the three cut off at an apostrophe, and 200 for the rest.

## Goals / Non-Goals

**Goals:** never frame an address Google rejects for a malformed `pb`; decide it during SSR so the server HTML is final.

**Non-Goals:** detecting Google outages, quota or key errors at runtime; repairing the three stored addresses (their tail is lost).

## Decisions

- **Validate `pb` structurally, not over the network.** `pb` is `!`-separated tokens `<field><type><value>`; an `m` token announces how many tokens follow inside it. Walking the tokens with a stack of open counts, every token must be well-formed (`\d+[a-zA-Z]…`), and every announced count must close exactly by the end. A cut-off address leaves a count open. Alternative — fetching the embed on the server and checking the status — adds a third-party round trip to every venue page render and a new failure mode; rejected.
- **Only `pb` is checked.** An embed address without `pb` (e.g. Embed API `?q=…`) keeps today's prefix check.
- **`mapEmbedPlace` stays prefix-based**, so the "Open in Google Maps" link survives for a broken address that still names the place; `isGoogleMapsLink` excludes anything with the embed prefix so a broken embed never becomes the link itself.
- **Admin snippet parsing** matches the closing quote with a back-reference (`src=(["'])(.*?)\1`), so `'` inside a double-quoted `src` stays.

## Risks / Trade-offs

- [Google changes the `pb` format] → every working address today validates (checked against all stored rows); a test pins a real full address.
- [A well-formed `pb` Google still rejects] → not caught; no stored address does this today.
