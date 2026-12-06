# Proposal

> **Planned on 2026-12-06.** First step of the mobile app: it ships before
> phase A (the read-only Expo app), so A starts with the website's data
> calls ready to use. Website behaviour does not change. `design.md` and
> `tasks.md` were written on 2026-12-07.

## Why

Every query the website makes (battles, emcees, events, locations, search, leaderboards, stats, annotations, auth) lives in `apps/web/src/services`. The mobile app needs the same queries, the same row mapping and the same annotation rules. Copying them would bring back the drift that `shared-utils-package` just removed. Almost all of this code is plain TypeScript around Supabase RPCs. The only part tied to the website is how the Supabase client is created.

## What Changes

- Add an npm workspace package `@battlerapph/data` at `packages/data`. Like `@battlerapph/utils`, it is source-only TypeScript with no build step, no React, no DOM and no environment access.
- Move these into it from `apps/web/src`:
  - `services/supabase/*`: every query and mutation, the `DataError` type, `callRpc`, the response types and the row mappers. `sitemap.ts` is SEO-only, so it stays in the website.
  - `services/query-options/*` (except the SSR prefetch helper): query keys and `queryOptions`, so both apps cache under the same keys. `@tanstack/react-query` becomes a peer dependency.
  - `lib/battle-lyrics/*` and `lib/battle-context-links.ts`: lyric mapping, references, verse groups and the annotation permission, span and error rules. These are pure logic.
  - The signed-in user type that `profiles.ts` currently imports from the website's store, the lyric types it borrows from `src/types/watch`, and `leagueEventsHref` (the app uses the website's URL paths).
  - Not moved: the mappers that build the website's legacy view model from `src/types` (`mapBattleDetailToView`, `mapApiEmceeToView`). They are website UI code and move to `apps/web/src/lib`.
- The package does not create a Supabase client. Each app supplies one once at startup (the website keeps picking a browser or server-rendering client per call; the app will pass its own). Calling the data layer before that SHALL fail with a clear error.
- The website imports from `@battlerapph/data` and deletes its local copies. Client creation, `VITE_*` config, the SSR prefetch helper and `sitemap.ts` stay in `apps/web`.
- The admin console is out of scope: its `src/api` layer is separate and write-heavy, and the mobile app does not need it.
- Railway: the web services' watch paths gain `/packages/data/**`.

## Capabilities

### New Capabilities

- `shared-data`: the platform-neutral data layer every public Battle Rap PH client shares, and how a client plugs in its Supabase connection.

### Modified Capabilities

None. Every website page keeps the behaviour its spec already describes.

## Impact

- New `packages/data` workspace (root lockfile). Turbo runs its `typecheck` and `test`. Existing tests such as `annotations.test.ts` and the `battle-lyrics` tests move with the code.
- `apps/web`: `src/services`, `src/lib/battle-lyrics`, `src/lib/battle-context-links.ts`, `src/types` where the moved code uses them, and every importer. The project rule that all website data access goes through `src/services` becomes "through `@battlerapph/data`, via `src/services` for client setup". Update `apps/web/CLAUDE.md` and `openspec/config.yaml` to match.
- Root `CLAUDE.md`: list the new package next to `packages/utils`.
- Railway web and web-staging: add the watch path. No new environment variables or third-party packages.
- Later changes (`account-deletion`, `apple-sign-in`, the mobile phases) add their calls to this package rather than to `apps/web`.
