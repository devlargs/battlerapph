# CLAUDE.md

`@battlerapph/data`: the public data layer shared by the website (`apps/web`)
and the planned mobile app. Every Supabase query and mutation the public
clients make, their row types, the TanStack Query keys and options, and the
lyric and annotation rules. The contract is
`openspec/specs/shared-data/spec.md`. The admin console does not use it.

## Client

The package never creates a Supabase client. Each app calls
`configureData({ getClient })` once at startup; `getClient` may return the
client or a promise of it (the website loads `supabase-js` on demand), and
`client()` always returns a promise. Every query calls `getClient()`
again, so the website can return a server client during SSR and a browser
client afterwards. A query run before `configureData` rejects with
`DataError('The data layer is not configured. Call configureData() first.')`
and sends nothing. Every failed call rejects with `DataError` carrying the
server's message; apps check `instanceof DataError` against this one class.

The website configures it in `getRouter()` (`apps/web/src/router.tsx`, via
`configureWebData()` in `apps/web/src/services/supabase/client.ts`).

## Layout

| Folder | What |
| --- | --- |
| `src/client.ts` | `configureData`, `client()`, `callRpc`, `DataError` |
| `src/queries/` | One file per area: battles, emcees, events, feedback (lyric line corrections), emcee-edit (emcee profile suggestions; the avatar is a base64 `picture` or a https link), suggested-picture (the address of a suggested avatar: the link, or a signed URL from the private `suggestions` bucket), matchup-correction (battle lineup corrections), battle-reviews (a battle's public reviews a page at a time, the signed-in user's own review, and posting, editing and deleting it; failures reject with `DataError` carrying one of `BATTLE_REVIEW_MESSAGES`), battle-votes (a battle's community tally, setting or clearing the user's vote, and `votesAfter` for the optimistic count), contribution-votes (likes and dislikes on annotations and feedback by id, setting or clearing the user's own, and `tallyAfter` for the optimistic count), battle-facts-correction (battle, event, tournament, venue and league facts corrections, and emcee battle history corrections; `page` is `battle`, `event`, `tournament`, `location`, `league` or `emcee`), my-feedback (own feedback history), user-pages (a user's props, the feedback they share and the annotations they wrote on their public page, and who a content page credits as its last updater), video-counts (asks for a recount of a battle's YouTube views and likes once they are a day old), locations, home, omnisearch, filters, leaderboards, site stats, annotations, auth, profiles, tournaments, leagues |
| `src/types/` | Row types returned by the `web_*` SQL functions |
| `src/query-options/` | `queryOptions` and query keys; `defaults.ts` holds the shared stale/gc times |
| `src/lyrics/` | Lyric mapping, references, verse groups, rhyme tags, annotation span/permission/error rules |
| `src/links.ts` | Website URL paths that the app shares: `leaguePath` (the website's league page), `leagueHandle` and `findLeague` (a league named in an address by slug, or by id without one), `leagueEventsHref` (the app's league link, since it has no league screen; the app passes it to `resolveReferenceHref`) |

## Rules

- Platform-neutral: no React components or hooks, no DOM, no Node APIs, no
  `process.env`/`import.meta.env`. Allowed packages: `@battlerapph/utils`,
  `@tanstack/react-query` and `@supabase/supabase-js` (type imports only);
  the last two are peer dependencies. `tsconfig.json` has no DOM lib, and
  `src/__tests__/platform-neutral.test.ts` enforces the rest.
- No build step: `exports` points at `src/index.ts`, which re-exports every
  module. Apps import from `@battlerapph/data` only, never deep paths.
- Tests live in `src/__tests__/` and import from `../index`. Fake the database
  with `configureData({ getClient: () => fakeClient })`, not `vi.mock`.
- Mapping rows to one app's own view model stays in that app (the website's is
  `apps/web/src/lib/battle-view.ts`); so do the sitemap queries and SSR
  prefetching.
- Changing a query or key changes the website and the app: run the root
  `npm run typecheck` and `npm run test`.

## Commands

```bash
npm run test -w @battlerapph/data       # vitest
npm run typecheck -w @battlerapph/data  # source without DOM, then tests
```
