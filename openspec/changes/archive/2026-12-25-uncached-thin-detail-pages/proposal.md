# Proposal

## Why

Emcee, event and venue pages replace a failed main list with an empty one. After one short database error the server answers 200 without the battles or events, and that thin copy is cached for 15 minutes, where a search engine can store it (issue #61).

## What Changes

- The server answers 500, uncached, when an emcee's battle history, an event's line-up or a venue's events cannot be read, as list pages already do.
- Optional parts keep failing quietly: event neighbours, the event's venue details, an emcee's latest events, line-ups for structured data and venue stats.
- In the browser the page still opens when its list fails. The list's place shows an error with "Try again". Today it wrongly says that nothing is logged, and counts read 0.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `site-navigation`: two new requirements beside "Failed pages are not cached", for a detail page whose main list fails on the server and in the browser.

## Impact

- `apps/web` only: the emcee, event and venue routes, their hooks and components, and the server prefetch helper.
