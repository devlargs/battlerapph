# Proposal

## Why

Issue #45: an event page is a poster and a list of match-ups. It never says who won, its title lacks "lineup" and "results", its performers have no address in structured data, shared links crop portrait posters to a strip, and nothing leads to the event before or after.

## What Changes

- Each battle on the card says its result in words, "Mhot def. Batas", in the page as first served. Visitors who hide results see the match-up instead, with a button to reveal, and never see a result flash by while the page loads.
- A short introduction in words: league, date, venue, battles, emcees and the most viewed battle.
- "Previous event" and "Next event" links within the league, by date.
- Title "FlipTop Unibersikulo 7 (2019): Lineup, Results & Lyrics", shortened when long and without "Results" when none is recorded.
- Structured data: an address for every performer, and a list of the battles.
- Share image: a small square card for posters that are not wider than tall, a large one for landscape art, with the image's width and height.
- Admin console: uploaded pictures are named from the record's name, and carry their size in the file name.

Already done and out of scope: league spelling and the organiser's address (#37), alternative text and dimensions (#34), machine-readable dates (#43). Existing `undefined-…` files keep their names until they are next replaced, as the issue asks.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `event-pages`: results, introduction, previous and next event.
- `seo-and-sitemap`: event title, event structured data, event share image.
- `admin-content-lists`: how uploaded pictures are named.

## Impact

- `supabase`: a new `web_event_neighbours` function with a check, and a data migration that adds the picture size to 42 event picture addresses that lack it.
- `packages/data`: a type, query and query options.
- `apps/web`: event route and page, SEO helpers, the hide-results setting before first paint.
- `apps/admin`: picture field and the forms that use it.
- No new dependency or environment variable. The migrations go out before the website build.
