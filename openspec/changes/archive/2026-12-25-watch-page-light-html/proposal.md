# Proposal

## Why

Issue #41: the watch page sends up to 1.2 MB of HTML for a page search engines are told not to index, and every battle page links to it. That HTML has no link in it, not even back to the battle, and no main landmark, so crawlers have nothing to follow and a visitor with scripts blocked is stuck.

## What Changes

- The server sends only the frame of the watch page: battle title, league and event, the video area, a back link and a "Read the full transcript" link to the battle page. The transcript is neither drawn nor embedded as data.
- The browser loads the lyrics, then watch mode works as before, including `?t=`.
- The watch page's content sits in a `<main>` landmark.

Unchanged: `noindex, follow`, the canonical address, 301s from old slugs, 404s for missing battles, `robots.txt`.

Out of scope: making this page the indexable "video page". That waits for Search Console's Video indexing report (see #40) and would be its own change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-watch-mode`: what the server sends for the page, and the main landmark. The page-weight rule moves out of "Line actions on the line in reach" and gets tighter.

## Impact

- `apps/web`: the watch route, `BattleWatch`, a new loading frame, `AppShell`'s watch branch.
- No database, dependency or environment change.
- A visitor who opens a watch address directly waits for one more request before the lyrics show. Coming from the battle page nothing changes, because the battle is already loaded.
