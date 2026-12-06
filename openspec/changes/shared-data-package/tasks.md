# Tasks

## 1. Package scaffold

- [x] 1.1 Create `packages/data` modelled on `packages/utils`: `package.json` (`@battlerapph/data`, private, `type: module`, `main`/`types`/`exports` → `src/index.ts`, `sideEffects: false`, `test`/`typecheck` scripts, dependency `@battlerapph/utils: "*"`, peers `@supabase/supabase-js` and `@tanstack/react-query` at the website's ranges, dev deps typescript/vitest/@types/node), `tsconfig.json` (no DOM lib), `tsconfig.test.json`, `vitest.config.ts`. Verify `npm install` at the root updates only the root lockfile and `npm ls @supabase/supabase-js @tanstack/react-query` shows one copy each.
- [x] 1.2 Add `src/client.ts` with `configureData({ getClient })`, the internal `client()` that throws the "not configured" `DataError`, `DataError` and `callRpc`; add `src/index.ts`. Verify with `src/__tests__/client.test.ts` (getter called per query; RPC error message kept) and `src/__tests__/unconfigured.test.ts` (rejects with the not-configured `DataError`, fake `rpc` never called), both passing under `npm run test -w @battlerapph/data`.
- [x] 1.3 Add `src/__tests__/platform-neutral.test.ts` adapted from utils: fails on DOM/Node/env globals and on non-relative imports other than `@supabase/supabase-js`, `@tanstack/react-query`, `@battlerapph/utils`. Verify it passes, and fails when a temporary `window` reference is added.

## 2. Move lyric and annotation logic

- [x] 2.1 `git mv` `apps/web/src/lib/battle-lyrics/*` and `lib/battle-context-links.ts` into `packages/data/src/lyrics/`, and `lib/league-links.ts` logic into `src/links.ts` (its one website importer now imports it from the package). Move `LineNote`/`LineNoteKind` and `BattleContext` into the package's lyric types; `apps/web/src/types/watch/*` re-export them. Rewrite `#/…` imports to relative ones and export from `index.ts`. Verify the moved tests (`annotation-*`, `lyrics-structure`, `references`, `transcript-outline`, `league-links`) pass in the package and `npm run typecheck -w @battlerapph/data` passes.

## 3. Move queries and query options

- [x] 3.1 `git mv` `services/supabase/types/*` to `packages/data/src/types/` and every `services/supabase/*.ts` except `client.ts` and `sitemap.ts` to `src/queries/`; switch them to the package's `client()`/`callRpc`/`DataError`. `fetchOwnProfile` returns the package's `SignedInUser` type (same fields as `AuthUser`). Verify package typecheck passes.
- [x] 3.2 Split `battles.ts`: move `mapApiEmceeToView`, `mapBattleDetailToView`, `BattleDetailViewModel` and the round builder to `apps/web/src/lib/battle-view.ts` (they use `#/types`); keep the rest in the package. Verify `grep -r "#/" packages/data/src` returns nothing.
- [x] 3.3 Rewrite `annotations.test.ts` to use `configureData` with a fake client instead of `vi.mock`, move it to `packages/data/src/__tests__/`. Verify it passes with the same cases as before.
- [x] 3.4 `git mv` every `services/query-options/*.ts` except `ssr.ts` to `src/query-options/`. Verify package typecheck and tests pass, and every query key string is unchanged (`git diff -M --stat` shows renames; `git diff -M` on those files shows only import lines).
- [x] 3.5 Build `src/index.ts` to re-export every module; resolve any duplicate export name by renaming in the package. Verify package typecheck passes.

## 4. Point the website at the package

- [x] 4.1 Add `@battlerapph/data: "*"` to `apps/web/package.json`. Cut `services/supabase/client.ts` down to client creation, `getSupabase()` and `configureWebData()` (calls `configureData({ getClient: getSupabase })`), throwing the package's `DataError` when `VITE_SUPABASE_*` is missing. Call `configureWebData()` at the top of `getRouter()` in `src/router.tsx`. Keep `sitemap.ts` and `query-options/ssr.ts` in place, importing `callRpc` from the package.
- [x] 4.2 Rewrite every website import of the moved modules (about 100 files: components, hooks, routes, `lib/`, `store/useAuthStore`) to `@battlerapph/data`, and `DataError` imports in the eight components. `AuthUser` becomes an alias of `SignedInUser`. Verify a search of `apps/web/src` for `#/services/supabase/`, `#/services/query-options/`, `#/lib/battle-lyrics` and `#/lib/battle-context-links` finds only imports of `client`, `sitemap` and `ssr`, and `npm run typecheck -w webapp` and `npm run test -w webapp` pass.
- [x] 4.3 Run `npm run build -w webapp`, start it and run `npm run smoke -w webapp`; verify every route returns as before.
- [x] 4.4 Run `npm run web` and check in the browser: home, battles list with filters, a battle page (Battle tab, Watch with lyrics and annotations), emcees and an emcee page, events and an event page, locations, leaderboards, omnisearch, sign-in and sign-out. Verify no console errors, data matches staging, and React Query devtools shows the same query keys as before the move (note them on `staging` first). Verify a server-rendered battle page's HTML contains its data (SSR uses the server client).

## 5. Docs and config

- [x] 5.1 Write `packages/data/CLAUDE.md` (rules, layout, commands, configureData contract), add the package to the root `CLAUDE.md` table and the shared-helpers paragraph, update `apps/web/CLAUDE.md` (data access through `@battlerapph/data`; `src/services` holds client setup, SSR prefetch and sitemap) and the data-access line in `openspec/config.yaml`. Verify each file mentions `@battlerapph/data` and no doc still says all queries live in `apps/web/src/services`.
- [x] 5.2 Add `/packages/data/**` to the watch paths of Railway services `web` and `web-staging`. Verify with the Railway MCP service config; if access fails, note it for the user and move on.

## 6. Integration

- [x] 6.1 From the root run `npm run typecheck`, `npm run test`, `npm run lint` and `npm run build`; all pass. Commit to `staging` locally as one `refactor:` commit (no push).

## Workflow follow-up

- Archive the change with `/openspec-archive` once verified, so `openspec/specs/shared-data/spec.md` exists.
- Phase A (`mobile-app-browse`) then builds on `@battlerapph/data`.
