# Proposal

## Why

The website and the admin console each keep their own copies of the same small helpers, and some copies have already drifted apart. The featured-month helpers are copied word for word into both apps. YouTube id parsing is written three times, two of them inside the website. Clip timestamps are formatted by four separate functions. Battle-format labels are written three times. A mobile app is planned and would make a third copy of all of it. One shared, platform-neutral utilities package gives every app the same answers from one place.

## What Changes

- Add an npm workspace package `@battlerapph/utils` at `packages/utils`: plain TypeScript with no runtime dependencies and no React, DOM, Node or environment access, so web, admin and a future React Native app can all import it.
- Move these into it, one module per topic, with unit tests:
  - **YouTube**: video id from a link or a bare id, thumbnail URL, watch URL.
  - **Time**: `m:ss` clip timestamps, the featured month (`YYYY-MM`) and its label ("March 2026"), short display dates ("Mar 05, 2026").
  - **Battles**: the list of battle formats and their short ("1v1") and long ("1 on 1") labels.
  - **Numbers**: compact view counts ("1.2M views").
  - **Text**: collapse whitespace, strip HTML, truncate on a word boundary, search-term highlight segments, MACRO_CASE to Title Case, initials.
  - **Lists**: shuffle and random page.
  - **Queries**: escaped `ilike` "contains" patterns, page ranges and page info for paged lists.
- Point the website and the admin console at the package and delete their local copies. Components, hooks, the Supabase client, Mantine colours and anything else tied to one platform stay in the app.
- Railway builds each app from its own folder today, so it cannot see `packages/`. Both services need to build from the repository root instead, rebuilding when `packages/utils` changes. These are settings on the Railway services, not files in the repository.

Two helpers settle on the safer of their copies, and the change is only visible with bad data. A negative or non-numeric clip time shows `0:00` instead of a broken string. An emcee battle with an unreadable date shows `-` instead of "Invalid Date".

## Capabilities

### New Capabilities

- `shared-utils`: the platform-neutral helpers every Battle Rap PH client shares, and what each one returns.

### Modified Capabilities

None. Every page and console screen keeps the behaviour its spec already describes.

## Impact

- New `packages/utils` workspace (root `package.json` `workspaces`, root lockfile). Turbo already runs its `typecheck` and `test`.
- `apps/web`: `services/supabase/{battles,home,events,emcees,omnisearch}.ts`, `lib/seo/{battle-seo,text}.ts`, `lib/{shuffle,highlight}.ts`, `lib/battle-lyrics/lyrics.ts`, and their importers.
- `apps/admin`: `utils/{formatTimestamp,getBattleTypeUtils,formatSettingName,getUserInitials}.ts`, `constants/youtube.ts`, `api/featuredBattles.ts`, `api/client.ts`, `BattleTypeSelect`, and their importers.
- Railway web and admin services, staging and production: root directory, build and start commands, watch paths.
- No new third-party packages and no new environment variables.
- The in-flight change `featured-month-philippine-time` will edit `currentMonthYear` in the shared package instead of in the admin's `featuredBattles.ts`.
- Not moved in this change: the website's lyrics engine (`lib/battle-lyrics`) and the `web_*` response types. Both are pure, but they are built around the website's view models. They should move as their own change once the mobile app needs them.
