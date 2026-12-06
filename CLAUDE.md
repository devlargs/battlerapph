# CLAUDE.md

Battle Rap PH monorepo. Each part keeps its own `CLAUDE.md` with the details —
read the one for the folder you are working in.

| Folder | What | Notes |
| --- | --- | --- |
| `apps/web` | Public website (TanStack Start, SSR), hosted on Railway | `apps/web/CLAUDE.md` |
| `apps/admin` | Admin console (Vite + React + Mantine), hosted on Railway | `apps/admin/CLAUDE.md` |
| `packages/utils` | `@battlerapph/utils`: pure TypeScript helpers shared by web, admin and the future mobile app | `packages/utils/CLAUDE.md` |
| `supabase` | Schema, migrations, storage, edge functions | `supabase/CLAUDE.md`; run the Supabase CLI from this folder |
| `tools` | Scripts run by hand (Mongo import, verse generator) and the migration replay used by `npm run test` | `tools/package.json` |

The admin, web and api used to be separate repos
(`devlargs/battlerapph-{admin,website,api}`). Their full history was imported
here on 2026-12-02 (secrets scrubbed from the api history); old tags were
renamed `admin-v*`, `web-v*` and `api-v*`. The NestJS + MongoDB API was then
replaced by Supabase and deleted: **there is no backend server any more.**
Both apps talk to Supabase directly (supabase-js, RLS), and the few things
that need a secret run as edge functions. Meilisearch was replaced by Postgres
full-text and trigram search.

## Commands

```bash
npm install         # once, at the root: npm workspaces install every app
npm run typecheck   # turbo: typecheck every app
npm run test        # turbo: every app's tests + replay of every migration (tools)
npm run build       # turbo: build admin and web
npm run dev         # turbo: every app's dev server
npm run web         # web dev server only (port 3000)
npm run admin       # admin dev server only (port 5173)
npx turbo run typecheck --filter=webapp   # one app (package name)
```

Package names: `webapp` (web), `battlerapph-admin`, `@battlerapph/utils`,
`battlerapph-tools`.

A helper that more than one app can use (no React, DOM, Node or env access)
goes in `packages/utils`, not in an app. Apps import it as
`@battlerapph/utils`; it has no build step.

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

The release workflows only tag; they do not deploy. Admin and web deploy on Railway from
their own folder (root directory `apps/admin` / `apps/web`, watch path
`/apps/admin/**` / `/apps/web/**`), so a push rebuilds only the app it
touches. The `staging` environment deploys the `staging` branch. Build
settings live on the Railway services; there is no `railway.json`. The lockfile is at
the repo root, so those builds run `npm install` without it; their
`VITE_SUPABASE_*` values are Railway service variables baked in at build time.
Migrations and edge functions are deployed with the Supabase CLI by hand (see
`supabase/CLAUDE.md`).

**Not yet set up:** with per-app root directories Railway cannot see
`packages/`, so a deploy of code that imports `@battlerapph/utils` fails until
both services build from the repo root (`npm run build -w <package>`, watch
paths that include `/packages/utils/**`).

`keep-supabase-awake.yml` pings Supabase weekly (repo secrets `SUPABASE_URL`,
`SUPABASE_ANON_KEY`). `report-workflow-failures.yml` opens a `ci-failure`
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
