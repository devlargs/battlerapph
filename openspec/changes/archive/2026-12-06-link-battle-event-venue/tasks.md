# Tasks

## 1. Battle link targets

- [x] 1.1 Add a `lib/` helper that derives the event handle and league id from a battle's event, with a test covering slug, id fallback and missing league; verify with `npx vitest run` on that file
- [x] 1.2 Add `eventHandle` and `leagueId` to the `Battle` view model and fill them in the battle mapper; verify with `npm run typecheck`

## 2. Battle page links

- [x] 2.1 Make "All battles", league, event, the heading emcee names and the "More from" heading real links with the current look; verify by fetching a battle page from the dev server and finding `href="/battles"`, `href="/events/…"` and `href="/emcees/…"`

## 3. Event page link

- [x] 3.1 Link the event page location to `/locations/<slug or id>`; verify by fetching an event page from the dev server and finding `href="/locations/…"`

## 4. Wrap-up

- [x] 4.1 Add a web CHANGELOG line and run `npm run test`, `npm run typecheck`, `npm run lint` and `npm run build` from the root; all pass

## Workflow follow-up

- Archive the change once verified.
