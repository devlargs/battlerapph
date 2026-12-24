# Proposal

## Why

Server HTML already contains the page's data, but the browser treats that data as out of date 5 minutes after the server rendered it (1 minute for the featured battle), while the server keeps serving the same copy for 15 minutes and then once more at any age. Most visits to a cached page therefore download everything again, including the 74 KB transcript, and redraw the page (issue #57).

## What Changes

- The server stops serving a copy of an archive page once it is an hour old; the next visit renders a new one.
- The website treats archive data (battles, emcees, events, venues, tournaments, leagues, home page) as current for that same hour, so data that arrived with a page is not downloaded again.
- Signed-in data, search-as-you-type results, the random emcee names and the YouTube recount keep their own lifetimes. The mobile app is unchanged.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `page-loading`: adds a limit on the age of a served page, and a requirement that data delivered with a page is not downloaded again.

## Impact

- `apps/web`: `lib/route-rules.ts`, a shared lifetime constant, `utils/query-helpers.ts`, `services/query-options/ssr.ts`, the hooks that read archive data, and `CLAUDE.md`.
- An edit made in the admin console can take up to an hour to reach a visitor of a rarely opened page, where the second download used to hide the old copy after 5 minutes.
- No data, dependency, environment or visual change.
