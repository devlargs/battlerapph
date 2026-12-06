# Design

## Context

- npm workspaces are `apps/*` and `tools`. There is one lockfile at the root, and Turbo runs `typecheck`, `test`, `build` and `lint` per package.
- The website uses TypeScript ^6 with `moduleResolution: bundler`, `verbatimModuleSyntax` and `noUnused*`. It builds with Vite 8 and TanStack Start/Nitro (SSR), and tests run with Vitest 4.
- The admin console uses TypeScript ^5.8 with `moduleResolution: Node`, which ignores the `exports` field. It builds with Vite 6 and runs `tsc && vite build`. It uses Vitest 3, ESLint, and Prettier with printWidth 100 and single quotes.
- Railway, read from the service settings on 2026-12-06, in both environments:
  - **web**: root directory `/apps/web`, watch path `/apps/web/**`, Railpack. It runs `npm run build` and then `npm run start`.
  - **admin**: root directory `/apps/admin`, watch path `/apps/admin/**`, Railpack. Railpack detects the Vite SPA and serves `dist`.
  - With a root directory set, Railway uploads only that folder, so `packages/` does not exist during the build.
- The mobile app will most likely be React Native/Expo, with Metro resolving workspace packages through symlinks.

## Goals / Non-Goals

**Goals:**
- One importable package of pure helpers. It has no build step, so its TypeScript source is the published entry and every bundler (Vite, Nitro, Metro) compiles it in place.
- Web and admin behave as before, except for the two bad-input cases in the proposal.

**Non-Goals:**
- No shared React hooks or components. The YouTube iframe player hooks stay per app: web and admin use the DOM iframe API, and mobile will need a native player.
- Not moving the lyrics engine or the `web_*` response types (see proposal → Impact).
- No shared Supabase client. Each app configures storage, PKCE and env differently.
- Not touching `largs-utils` (`isValidHttpUrl`, `unslugify`) in the admin.

## Decisions

1. **`packages/utils`, published as `@battlerapph/utils`.** Root `workspaces` becomes `["apps/*", "packages/*", "tools"]`. The package is `private` and `type: module`. `main`, `types` and `exports["."]` all point to `./src/index.ts`. `exports` serves bundler and Metro, and `main`/`types` serve the admin's `moduleResolution: Node`. Each app adds `"@battlerapph/utils": "*"`.
   - *Alternative:* a TS path alias into `../../packages/utils`. Rejected: it would not reach a mobile app, and it hides the dependency from npm and Turbo.
   - *Alternative:* building to `dist/` with `tsc`. Rejected: it adds a build step to `dev`, `typecheck` and `test` ordering for no gain, because all three bundlers compile TypeScript from linked workspaces.
2. **Source rules.** The package has extensionless relative imports, `import type` for types, no comments (the website's rule), and no dependencies. Its own `tsconfig.json` uses `lib: ["ES2022"]` with no DOM, so any DOM use is a type error. `verbatimModuleSyntax`, `strict` and `noUnused*` are on, so the package compiles under both apps' settings.
3. **Modules.** One module per topic under `src/`, each re-exported from `src/index.ts`. Apps import only from `@battlerapph/utils`, never from deep paths.

   | Module | Contents |
   | --- | --- |
   | `youtube` | `extractYoutubeVideoId`, `youtubeThumbnailUrl`, `youtubeWatchUrl`, `YOUTUBE_WATCH_URL_PREFIX` |
   | `time` | `formatTimestamp`, `currentMonthYear`, `formatMonthYearLabel`, `formatShortDate`, `formatIsoDate` |
   | `battle` | `BATTLE_TYPES`, `BattleType`, `battleTypeLabel`, `battleTypeLongLabel` |
   | `numbers` | `formatViewCount` |
   | `text` | `collapseWhitespace`, `stripHtml`, `truncate`, `highlightSegments`, `HighlightSegment`, `macroCaseToTitle`, `initials` |
   | `random` | `shuffle`, `randomPage` |
   | `query` | `containsPattern`, `quotedContainsPattern`, `pageRange`, `toPageInfo`, `PageInfo`, `Paginated` |

   Apps may keep their old local names by re-exporting or wrapping only where the rename would touch many call sites. Admin `getBattleTypeColor` stays in the admin because Mantine colour names are a UI concern. The website's `resolveBattleYoutubeId(battle)` stays in the website, because it takes a website view model. It calls the shared `extractYoutubeVideoId`. The duplicate in `battle-seo.ts` goes away.
4. **Which copy wins.** `formatTimestamp` uses the admin's clamped version. The short-date helper uses the website's events version, which returns `-` on bad input, for all three website callers. `battleTypeLabel` keeps the website's fuzzy fallback for legacy values. `currentMonthYear` moves unchanged, still in local time; Philippine time is the separate in-flight change.
5. **Tests.** The package gets Vitest ^4 (already in the repo) and `test` / `typecheck` scripts, so `npm run test` and `npm run typecheck` at the root cover it through Turbo. The existing tests for moved code move with it: website `seo/text.test.ts` and `shuffle.test.ts`, admin `formatTimestamp.test.ts`. Every requirement in `specs/shared-utils/spec.md` gets a test.
6. **Guarding against new copies.** A package test reads `src/` and fails on any `import` that is not relative, and on any use of `window`, `document` or `process.env`. Together with the no-DOM `lib`, this enforces the platform-neutral requirement.
7. **Railway builds from the repo root (deferred: the user put Railway out of scope on 2026-12-06; not applied, kept here as the plan).** For both services, in staging and production:
   - **web**:
     - root directory `/`
     - build command `npm run build -w webapp`
     - start command `npm run start -w webapp`
     - watch paths `/apps/web/**`, `/packages/utils/**`, `/package-lock.json`
   - **admin**:
     - root directory `/`
     - build command `npm run build -w battlerapph-admin`
     - service variable `RAILPACK_SPA_OUTPUT_DIR=apps/admin/dist`, so Railpack still serves the built SPA with its static server
     - watch paths `/apps/admin/**`, `/packages/utils/**`, `/package-lock.json`

   Building from the root also means Railway installs from the root lockfile (`npm ci`), which fixes the lockfile-less installs `CLAUDE.md` describes. When this is applied, the root `package.json` needs `"engines": { "node": "25.x" }` so the website keeps its Node version.
   - *Alternative:* keep per-app root directories and copy the package into each app before committing. Rejected: two copies are exactly what this change removes.

## Risks / Trade-offs

- [Railway settings must change before the first push that imports the package. Otherwise staging builds fail with "Cannot find module @battlerapph/utils".] → The commit stays local, as agreed. The user, or Claude with the user's go-ahead, applies the staging settings first. Production settings change just before `staging` is merged into `main`.
- [Railpack may not honour `RAILPACK_SPA_OUTPUT_DIR` from a workspace root for the admin.] → Check the staging admin deploy. Fallback: start command `npm run preview -w battlerapph-admin`, with `preview.host`/`preview.port` read from `PORT` in the admin's `vite.config.mjs`.
- [A root `npm ci` installs every workspace, including the tools' `mongodb` and `pglite`, so builds get slower.] → Accepted. Builds are cached, and that is the price of one lockfile.
- [Nitro SSR could externalise the linked package and then fail to load `.ts` at runtime.] → Vite does not externalise symlinked workspace packages. Verify with `npm run build -w webapp` and then `npm run start -w webapp` against a real page. If it does get externalised, add the package to `ssr.noExternal`.
- [The admin's `tsc` typechecks the package with TypeScript 5.8, while the package itself typechecks with 6.] → The package uses no TS-6-only syntax. Both checks run in `npm run typecheck`.

## Migration Plan

1. Land the package and both apps' switch-over in one local commit on `staging`.
2. Apply the Railway settings to the **staging** services, then push `staging` and confirm both staging deploys work: home, a battle page, the admin battles table, the featured-battle dialog.
3. Before merging `staging` into `main`, apply the same settings to the **production** services.

Rollback: revert the commit. The new root-directory settings still build the old code, because each app's workspace build command works with or without the package.
