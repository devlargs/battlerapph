# Tasks

## 1. Database

- [x] 1.1 Add a migration creating `slug_history` with RLS (anyone reads, no client writes), an after-update trigger on every table that has `sync_slug` recording the old slug (and deleting the history row when the new slug is a former one), and an after-delete trigger removing a record's rows; verify with `npm run test -w battlerapph-tools`
- [x] 1.2 In the same migration, recreate `web_battle_detail`, `web_emcee_detail`, `web_event_detail` and `web_location_detail` so the lookup falls back to `slug_history` after id and current slug
- [x] 1.3 Add checks in `tools/src/migration-checks/web.mjs`: a renamed emcee is found by its old slug; a current slug beats a former one; renaming back restores the slug; deleting the record removes its history; anon cannot insert into `slug_history`; verify with `npm run test`
- [x] 1.4 Add a `feat:` line under `## [Unreleased]` in `supabase/CHANGELOG.md`

## 2. Website

- [x] 2.1 In the battle detail and watch, emcee, event and location route loaders, redirect (301) to the current slug when the handle is neither the record's id nor its slug, keeping search params; cover the handle comparison with a unit test in `src/lib/`; verify with `npm run test -w webapp`
- [x] 2.2 Add a `fix:` line under `## [Unreleased]` in `apps/web/CHANGELOG.md` (old links keep working after a rename)

## 3. Verify

- [x] 3.1 Run `npm run typecheck` and `npm run test` from the root; both pass
- [x] 3.2 Locally (`npx supabase start`), rename an emcee in the admin and open its old address on the site; it redirects to the new one (done against the hosted project instead: a temporary emcee renamed by SQL, its old address answered 301 to the new one on a local dev server; the emcee was then deleted)
