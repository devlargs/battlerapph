# Design

## Context

See `proposal.md` for why. What the code looks like today (read on 2026-12-07):

- `apps/web/src/services/supabase/client.ts` does three jobs: it defines `DataError`, it builds one browser client and one server client (`getSupabase()` checks `typeof window`, reads `VITE_*` through `#/config/supabase`), and it defines `callRpc`. Every other `services/supabase/*.ts` file imports `getSupabase`/`callRpc`/`DataError` from it. Ten call sites use `getSupabase()` directly (auth, profiles, annotations); the rest go through `callRpc`.
- Eight components check `error instanceof DataError`, importing the class from `#/services/supabase/client`.
- The code that moves uses no DOM, `window` or env apart from `client.ts` and `query-options/ssr.ts` (`import.meta.env.SSR`). Both stay in the website.
- The code that moves imports four website-only things:
  - `#/store/useAuthStore` (`AuthUser` type) from `profiles.ts`.
  - `#/types/watch/battle` (`LineNote`) and `#/types/watch/battle-context` (`BattleContext`) from `lib/battle-lyrics`.
  - `#/lib/league-links` (`leagueEventsHref`) from `references.ts`. `references.ts` also builds `/emcees/…`, `/events/…`, `/battles/…/watch` hrefs inline.
  - `#/types` (the website's legacy view model: `Battle`, `Emcee`, `TranscriptRound`, `VerseGroup`) from `battles.ts`, used only by `mapApiEmceeToView`, `mapBattleDetailToView` and the round builder behind it.
- `packages/utils` sets the pattern for a source-only workspace: `main`/`types`/`exports` point at `src/index.ts`, `tsconfig.json` has `lib: ["ES2022"]` and no DOM, tests live in `src/__tests__`, and `platform-neutral.test.ts` fails on non-relative imports and browser/Node globals. The website's Vite (client and SSR) already compiles it with no extra config.
- `services/supabase/annotations.test.ts` replaces the client module with `vi.mock('#/services/supabase/client')`.

## Goals / Non-Goals

**Goals:**
- One copy of every public query, mapper, query key and annotation rule, importable unchanged by the website (browser and SSR) and by Expo.
- The website renders the same data with the same query keys after the move; only import paths change.
- A test proves the package needs no DOM, env or Node and refuses to run unconfigured.

**Non-Goals:**
- Changing any query, RPC, query key or stale time.
- The admin console's `src/api` layer.
- A build step, publishing, or versioning the package separately.
- Any React hook or component. Hooks stay in each app.
- The Expo app itself (phase A).

## Decisions

### 1. `configureData({ getClient })`, called per request, not a stored client

The package holds a single module-level getter. `configureData({ getClient })` sets it; an internal `client()` calls it on every query and throws `DataError('The data layer is not configured. Call configureData() first.')` if it was never set. `callRpc` moves into the package and uses `client()`.

The website's `services/supabase/client.ts` keeps `getSupabase()` exactly as it is and passes it as the getter, so the browser/server split still happens per call (spec: "Website on the server and in the browser").

*Alternatives:* passing a `SupabaseClient` to `configureData` would freeze one client, which breaks SSR where the server and browser clients differ. Passing the client as an argument to every query would change ~40 signatures and every query-option, for no gain over a getter.

### 2. The website configures in `getRouter()`

`getRouter()` in `src/router.tsx` runs on the server for each request and once in the browser, before any loader or query. Calling `configureData({ getClient: getSupabase })` there covers both. It is idempotent, so calling it per request is fine. The call lives in a small `configureWebData()` exported from `services/supabase/client.ts` so `router.tsx` does not need to know the details.

*Alternative:* a side-effect import of `client.ts`. It is easy to tree-shake away or import too late, and `sideEffects: false` packages make it fragile.

### 3. `DataError` is defined once, in the package

The website imports `DataError` from `@battlerapph/data`, so `instanceof` checks in components keep working, because there is only one class. The website's own "not configured (`VITE_SUPABASE_*` missing)" error also uses the package's `DataError`.

### 4. Supabase and TanStack Query are peer dependencies; type-only use of Supabase

The package never calls `createClient`; it only needs the `SupabaseClient` type, and it calls methods on the instance the app gives it. Making `@supabase/supabase-js` and `@tanstack/react-query` peers means there is one copy of each in an app's bundle, and `queryOptions` keys match the app's `QueryClient`. `@battlerapph/utils` is a normal dependency (`"*"`, like the website uses). No new third-party packages: both peers are already in the root lockfile.

### 5. Website view-model mappers stay in the website

`mapApiEmceeToView`, `mapBattleDetailToView`, `BattleDetailViewModel` and the round builder turn RPC rows into the website's legacy `#/types` view model (AI Studio template types with placeholder stats). That shape is a website UI concern; the app will map rows to its own screens. They move to `apps/web/src/lib/battle-view.ts`. Everything else in `battles.ts` (fetches, `queryBattles`, `resolveBattleYoutubeId`, search types) moves.

*Alternative:* move `#/types` too. That would ship the website's placeholder view model to the app and its name `VerseGroup` clashes with the lyric `VerseGroup`.

### 6. Website-only types the moved code needs move with it

- `AuthUser` becomes the package's `SignedInUser` type returned by `fetchOwnProfile`; `useAuthStore` imports it and keeps `AuthUser` as an alias so the website's components do not change.
- `LineNote`/`LineNoteKind` and `BattleContext` move into the package's lyric types. `#/types/watch/*` re-export them so the website's existing imports still resolve.
- `leagueEventsHref` moves into the package (`links.ts`), next to the inline `/emcees`, `/events`, `/battles` builders in `references.ts`. The app uses the website's URL paths (mobile-app-browse decision), so these are shared routes, not website details. `reference-leaderboard-links.ts`, its only other user, imports it from the package; `league-links.ts` and its test move to the package.

### 7. Layout and one entry point

```
packages/data/src/
  client.ts          configureData, DataError, callRpc (internal client())
  links.ts           leagueEventsHref
  queries/           every services/supabase/*.ts except client.ts and sitemap.ts
  types/             services/supabase/types/*
  query-options/     every services/query-options/*.ts except ssr.ts
  lyrics/            lib/battle-lyrics/* and battle-context-links.ts
  index.ts           re-exports everything
  __tests__/         tests, one per topic
```

Same rules as `@battlerapph/utils`: apps import from `@battlerapph/data` only, no deep paths, no build step. If two modules export the same name, the clash is fixed by renaming in the package when building the index (the compiler reports it), not by adding deep imports.

`sitemap.ts` stays in the website and calls the package's `callRpc`, so it shares the configured client.

### 8. Tests

- Existing tests move with the code: `annotations.test.ts`, the five `battle-lyrics` tests, `league-links.test.ts`. `annotations.test.ts` stops mocking a module and instead calls `configureData` with a fake client object, which is the same seam the apps use.
- New `client.test.ts`: unconfigured query rejects with the "not configured" `DataError` and the fake client's `rpc` is never called; the getter is called on each query (swap the returned client between two calls and see each used); an RPC `{ error: { message: 'battle not found' } }` rejects with a `DataError` whose message is `battle not found`.
- New `platform-neutral.test.ts` adapted from utils: fails on DOM/Node/env globals and on any non-relative import other than `@supabase/supabase-js` (type-only), `@tanstack/react-query` and `@battlerapph/utils`. `tsconfig.json` has no DOM lib, so typecheck catches the same thing.
- Website: typecheck, existing tests, `npm run build`, and `npm run smoke` against the built server plus a dev-server check of home, a battle page (Battle and Watch, with annotations), emcees, events, locations, search and sign-in. Network requests and query keys are compared with React Query devtools before and after.

### 9. Docs and config

`packages/data/CLAUDE.md` (copying the utils layout), root `CLAUDE.md` table and the "helper goes in packages/utils" paragraph, `apps/web/CLAUDE.md` (data access goes through `@battlerapph/data`; `src/services` keeps client setup, SSR prefetch and sitemap), and `openspec/config.yaml` context line "all web data access goes through src/services". `apps/web/CHANGELOG.md` gets no `[Unreleased]` line because nothing user-visible changes, so the web release workflow will not tag a release for this alone.

### 10. Railway watch paths

Add `/packages/data/**` to `web` and `web-staging` through the Railway MCP. Admin does not import the package and keeps its paths. If Railway access fails, the task is left for the user and reported.

## Risks / Trade-offs

- [Forgetting to configure in a new entry point (e.g. a server function outside the router)] → every query fails loudly with the "not configured" `DataError` instead of silently using a wrong client; the smoke test hits SSR pages, which would show it.
- [Two copies of `@tanstack/react-query` or `@supabase/supabase-js` if versions drift] → peers, not dependencies; npm workspaces hoist one copy; `npm ls` check in tasks.
- [Moving ~3,800 lines in one commit makes review hard] → moves are file renames with only import lines changed (git detects them); the view-model split and `configureData` are the only new logic.
- [Global mutable getter in a module] → accepted: one app per JS runtime. No test-only reset export: each test calls `configureData` itself, and the "unconfigured" test lives in its own file so Vitest gives it fresh module state.
- [Vite SSR not transpiling the TS source] → the same mechanism already works for `@battlerapph/utils`; the build and smoke run cover it.

## Migration Plan

One commit on `staging`: create the package, move files with `git mv`, rewrite imports, configure in `getRouter()`, update docs. No database migration and no environment variables. Rollback is reverting that commit; the Railway watch path is harmless to leave.
