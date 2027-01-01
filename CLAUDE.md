# CLAUDE.md

Battle Rap PH monorepo. Each part keeps its own `CLAUDE.md` with the details —
read the one for the folder you are working in.

| Folder | What | Notes |
| --- | --- | --- |
| `apps/web` | Public website (TanStack Start, SSR), hosted on Railway | `apps/web/CLAUDE.md` |
| `apps/admin` | Admin console (Vite + React + Mantine), hosted on Railway | `apps/admin/CLAUDE.md` |
| `packages/utils` | `@battlerapph/utils`: pure TypeScript helpers shared by web, admin and the future mobile app | `packages/utils/CLAUDE.md` |
| `packages/tokens` | `@battlerapph/tokens`: every design value (colours, type, spacing, radii, shadows, motion) shared by web and the mobile app; generates web's `tokens.css` and the app's `tokens.json` | `packages/tokens/CLAUDE.md` |
| `packages/data` | `@battlerapph/data`: the public data layer (Supabase queries, query options, lyric and annotation rules) shared by web and the future mobile app | `packages/data/CLAUDE.md` |
| `supabase` | Schema, migrations, storage, edge functions | `supabase/CLAUDE.md`; run the Supabase CLI from this folder |
| `tools` | Scripts run by hand (Mongo import, backfills) and the migration replay used by `npm run test` | `tools/package.json` |

The admin, web and api used to be separate repos
(`devlargs/battlerapph-{admin,website,api}`). Their full history was imported
here on 2026-12-02 (secrets scrubbed from the api history); old tags were
renamed `admin-v*`, `web-v*` and `api-v*`. The NestJS + MongoDB API was then
replaced by Supabase and deleted: **there is no backend server any more.**
Both apps talk to Supabase directly (supabase-js, RLS), and the few things
that need a secret run as edge functions. Meilisearch was replaced by Postgres
full-text and trigram search.

## SEO first

Every change to the public website is made with search in mind, before looks or
convenience. The rules are in `apps/web/CLAUDE.md` ("SEO first"). The same goes
for shared code, migrations and `web_*` functions that feed public pages: do
not drop or slow down data that titles, descriptions, structured data or the
sitemap read.

## Commands

```bash
npm install         # once, at the root: npm workspaces install every app
npm run typecheck   # turbo: typecheck every app
npm run test        # turbo: every app's tests + replay of every migration (tools)
npm run build       # turbo: build admin and web
npm run dev         # turbo: every app's dev server
npm run web         # web dev server only (port 3000)
npm run admin       # admin dev server only (port 5173)
npm run ios         # mobile app: Expo dev server, opens the iOS simulator
npm run android     # mobile app: Expo dev server, opens the Android emulator
npx turbo run typecheck --filter=webapp   # one app (package name)
```

Package names: `webapp` (web), `battlerapph-admin`, `@battlerapph/utils`,
`@battlerapph/data`, `@battlerapph/tokens`, `battlerapph-tools`.

A helper that more than one app can use (no React, DOM, Node or env access)
goes in `packages/utils`, not in an app. Apps import it as
`@battlerapph/utils`; it has no build step. A query, query option or lyric
rule the website and the mobile app share goes in `packages/data`
(`@battlerapph/data`, same rules, no build step); the admin console keeps its
own `src/api`.

`supabase/` is not an npm workspace — it is SQL and Deno.

- **One lockfile, at the root.** npm ignores lockfiles inside a workspace.
- Everything must work on macOS and Windows: npm scripts use Node, not POSIX
  shell tricks; paths go through `node:path`.
- `npm run test` replays every migration in `supabase/supabase/migrations`
  into PGlite (in-process Postgres with Supabase stubs) and runs the checks in
  `tools/src/verify-migrations.mjs` and `tools/src/migration-checks/*.mjs`.
  A migration change needs a check there.

## Before pushing

Run `npm run test` and `npm run typecheck` from the root; both must pass,
because CI (`.github/workflows/ci.yml`) runs the same two on every push to
`main`.

On `staging` (pushes and PRs into it), `.github/workflows/ci-staging.yml`
merges `main` into the commit and runs typecheck, test, lint and build on the
result, so a staging → main merge is unlikely to break anything. Railway's
"Wait for CI" is on, so a failing run there also holds the staging deploy.

## Releases

Each releasable part has its own workflow in `.github/workflows/`, triggered by
a push to `main` that touches its folder:

| Workflow | Folder | Tag |
| --- | --- | --- |
| `release-admin.yml` | `apps/admin` | `admin-v<x.y.z>` |
| `release-web.yml` | `apps/web` | `web-v<x.y.z>` |
| `release-supabase.yml` | `supabase` | `supabase-v<x.y.z>` |

Each releases only when its own `CHANGELOG.md` has an `## [Unreleased]`
entry, and sizes the bump from commits touching its own folder.

Back-to-back pushes are safe. Runs of one workflow are queued (`concurrency`),
and each run checks out the **latest `main`**, not the commit that started it.
So a queued run already has the release commit from the run before it. If that
run already released its notes, `[Unreleased]` is empty and the queued run
skips. If a push lands on the same changelog lines while a run is working, the
rebase conflicts. The run then steps aside without failing, and the run queued
by that push releases everything. `tools/src/workflow-checks/release.test.mjs`
replays these cases against a throwaway git repo as part of `npm run test`.

The release workflows only tag; they do not deploy. Railway project
`battlerapph` has two environments: `production` (services `web`, `admin`,
branch `main`) and `staging` (services `web-staging`, `admin-staging`, branch
`staging`). Every service builds from the **repo root** (no root directory),
so the root lockfile and `packages/*` are in the build. Build settings
live on the Railway services; there is no `railway.json`.

| Service | Region | Build | Watch paths |
| --- | --- | --- | --- |
| web, web-staging | Singapore (`asia-southeast1-eqsg3a`) | Railpack, `npm run build -w webapp`, start `npm run start -w webapp`, `RAILPACK_NODE_VERSION=25` | `/apps/web/**`, `/packages/utils/**`, `/packages/data/**`, `/packages/tokens/**`, `/package.json`, `/package-lock.json` |
| admin, admin-staging | `admin`: San Francisco (`sfo`); `admin-staging`: Singapore | `apps/admin/Dockerfile` (Node build, then Caddy serving `dist`) | `/apps/admin/**`, `/packages/utils/**`, `/package.json`, `/package-lock.json` |

Keep `web` in Singapore: it is the Railway region closest to the visitors
(Philippines) and the database (Sydney). If uncached pages turn slow while the
service's CPU is high for its traffic, it may be on a slow host: redeploy it.

Both listen on `PORT=8080` (set on the service; domains target 8080).
`VITE_*` values are Railway service variables baked in at build time (the
admin Dockerfile declares them as `ARG`s). There is one Supabase project for
now, so both environments use the same `VITE_SUPABASE_*` values; production
web also sets `VITE_SITE_URL`, `VITE_MAINTENANCE_MODE=true` (every page
answers 503 with the maintenance notice; set `false` and redeploy to go live) and `VITE_INDEXABLE=true`, staging
web sets its own `VITE_SITE_URL`.
Migrations and edge functions are deployed with the Supabase CLI by hand (see
`supabase/CLAUDE.md`).

`keep-supabase-awake.yml` pings Supabase weekly (repo secrets `SUPABASE_URL`,
`SUPABASE_ANON_KEY`). `watch-youtube-uploads.yml` looks for new battles on the
watched YouTube channels every hour (repo secret `SUPABASE_SECRET_KEY`) for the
admin's New Uploads page. `update-featured-battle-stats.yml` recounts the
featured battle's YouTube views and likes every 30 minutes (same secret). Like
every schedule they run from `main` only, and GitHub pauses them after 60 days
without repo activity. `report-workflow-failures.yml` opens a `ci-failure`
issue when a listed workflow fails on `main` — add new workflows to its list.

Never commit secrets. Env files are gitignored; each app has a `.env.example`
with the names. The values live in the private `devlargs/battlerapph-env` repo.

## Git conventions

- Work on `main` directly; no worktrees, no feature branches unless asked.
- Pull `main` before starting.
- Commit **and push to `main`** after every user request, once `npm run test`
  and `npm run typecheck` pass.
- A commit message is a **single title line**: `<type>: <short imperative summary>`
  with types `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`,
  `build`, `ci`, `chore`, `revert`.
- No body, and **no `Co-Authored-By:` or any other attribution trailer** —
  never credit Claude or Cursor.
- When the request is a GitHub issue, end the title with `, fixes #<number>`.
- A change that spans folders (a migration and the app code that reads it)
  goes in one commit.
