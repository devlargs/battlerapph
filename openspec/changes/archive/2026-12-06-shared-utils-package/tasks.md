# Tasks

## 1. Package scaffold

- [x] 1.1 Create `packages/utils` (`package.json` named `@battlerapph/utils`, private, `type: module`, `main`/`types`/`exports` → `./src/index.ts`, `typecheck` + `test` scripts, devDeps `typescript` ^6 and `vitest` ^4; a no-DOM `tsconfig.json`; `src/index.ts`). Add `packages/*` to the root `workspaces`. Run `npm install` at the root. Verify `npm ls @battlerapph/utils` resolves to the workspace and `npx turbo run typecheck --filter=@battlerapph/utils` passes
- [x] 1.2 Add the platform-neutral guard test (relative imports only; no `window`, `document` or `process.env`). Verify it passes, and that it fails if a temporary `document` reference is added

## 2. Shared modules with tests

- [x] 2.1 `youtube` module (id extraction, thumbnail, watch URL) with tests covering the spec's YouTube scenarios, including watch, embed, youtu.be, a bare id, other hosts and blank input; verify with `npm run test -w @battlerapph/utils`
- [x] 2.2 `time` module (`formatTimestamp` clamped, `currentMonthYear`, `formatMonthYearLabel`, `formatShortDate`) with tests for each Clip timestamp, Featured month and Short display date scenario, the current month using a fixed clock; move the admin's `formatTimestamp.test.ts` cases here; verify the package tests pass
- [x] 2.3 `battle` module (`BATTLE_TYPES`, `BattleType`, short label with the legacy fallback, long label) with tests for every format plus missing and unknown formats; verify the package tests pass
- [x] 2.4 `numbers`, `text` and `random` modules, moving the website's `seo/text.test.ts` and `shuffle.test.ts` cases with them, and adding tests for view counts, highlight segments (including regex characters in the query), `macroCaseToTitle` and `initials`; verify the package tests pass
- [x] 2.5 `query` module (`containsPattern`, `quotedContainsPattern`, `pageRange`, `toPageInfo`, `PageInfo`, `Paginated`) with tests for the Search patterns and Page ranges scenarios; verify the package tests pass

## 3. Website switch-over

- [x] 3.1 Add `"@battlerapph/utils": "*"` to `apps/web/package.json`. Replace the local copies with package imports and delete them, along with the moved test files:
  - `extractYoutubeVideoId` and `battleYoutubeThumbnail` (`services/supabase/battles.ts`)
  - the regex copy in `lib/seo/battle-seo.ts`
  - `battleFormatLabel`
  - `formatBattleDate`, both the battles and emcees versions
  - `formatEventDetailDate`
  - `currentMonthYear` and `formatFeaturedMonthLabel` (`services/supabase/home.ts`)
  - `formatViews` and `formatTimestamp` (`services/supabase/omnisearch.ts`)
  - `formatTimestamp` (`lib/battle-lyrics/lyrics.ts`)
  - `lib/shuffle.ts`, `lib/highlight.ts`, `lib/seo/text.ts`

  Verify `grep` finds no remaining definitions, and `npm run typecheck -w webapp` and `npm run test -w webapp` pass
- [x] 3.2 Build and run the website the way Railway will: `npm run build -w webapp` then `npm run start -w webapp`. Load `/`, `/battles`, a battle page, an emcee page and an event page. Check the server log is clean and that thumbnails, format labels, dates, view counts and search highlights look as before
- [x] 3.3 Add `misc: general clean-up behind the scenes` under `## [Unreleased]` in `apps/web/CHANGELOG.md`, and update `apps/web/CLAUDE.md` (Layering: pure cross-app helpers live in `@battlerapph/utils`). Verify the file reads correctly

## 4. Admin switch-over

- [x] 4.1 Add `"@battlerapph/utils": "*"` to `apps/admin/package.json`. Replace these with package imports and delete the local copies:
  - `utils/formatTimestamp.ts` (and its test)
  - `getBattleTypeLabel`, keeping `getBattleTypeColor` and typing it with the shared `BattleType`
  - `BattleTypeSelect`'s options and labels
  - `constants/youtube.ts`
  - `utils/formatSettingName.ts`, `utils/getUserInitials.ts`
  - `currentMonthYear` / `formatMonthYearLabel` in `api/featuredBattles.ts`
  - `pageRange`, `toPageInfo`, `PageInfo`, `Paginated`, `containsPattern` and `quotedContainsPattern` in `api/client.ts`, re-exported so `api/*` importers keep working

  Verify `npm run test -w battlerapph-admin` passes; it runs typecheck, prettier, lint, vitest and build
- [x] 4.2 Run the admin dev server and check these against the remote Supabase project (no admin login was available, so this was verified with a render test of the type select, a dev-server compile of every changed module, and the admin build): the Battles table (format badges, views), the battle form's type select, the featured-battle dialog's default month and labels, a verse line timestamp, the site-settings names, and the user-menu initials
- [x] 4.3 Add `misc: general clean-up behind the scenes` under `## [Unreleased]` in `apps/admin/CHANGELOG.md`, and update `apps/admin/CLAUDE.md` (shared helpers). Verify the file reads correctly

## 5. Repo docs and integration

- [x] 5.1 Update the root `CLAUDE.md`:
  - the folder table gets `packages/utils`
  - the package names
  - a note that Railway's per-app root directories cannot see `packages/` yet
  - the rule that new cross-app pure helpers go in the package

  Add a `packages/utils/CLAUDE.md` stating the platform-neutral rules. Verify the docs match the design
- [x] 5.2 Run `npm run typecheck`, `npm run test`, `npm run lint` and `npm run build` from the root; all pass

## Workflow follow-up

- Railway is out of scope (user's decision, 2026-12-06). Its services still build from `/apps/web` and `/apps/admin`, so deploys of this commit will fail until they build from the repo root (design.md, Decision 7).
- Tell the `featured-month-philippine-time` change that `currentMonthYear` now lives in `packages/utils/src/time.ts`.
- Commit locally to `staging` (single-line `refactor:` title, no trailers); the user pushes.
- Archive the change with `/openspec-archive` once implementation is verified.
