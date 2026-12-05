# Tasks

## 1. Database

- [ ] 1.1 Add a migration creating `slug_history` with RLS (anyone reads, no client writes), an after-update trigger on every table that has `sync_slug` recording the old slug (and deleting the history row when the new slug is a former one), and an after-delete trigger removing a record's rows; verify with `npm run test -w battlerapph-tools`
- [ ] 1.2 In the same migration, recreate `web_battle_detail`, `web_emcee_detail`, `web_event_detail` and `web_location_detail` so the lookup falls back to `slug_history` after id and current slug
- [ ] 1.3 Add checks in `tools/src/migration-checks/web.mjs`: a renamed emcee is found by its old slug; a current slug beats a former one; renaming back restores the slug; deleting the record removes its history; anon cannot insert into `slug_history`; verify with `npm run test`
- [ ] 1.4 Add a `feat:` line under `## [Unreleased]` in `supabase/CHANGELOG.md`

## 2. Website

- [ ] 2.1 In the battle detail and watch, emcee, event and location route loaders, redirect (301) to the current slug when the handle is neither the record's id nor its slug, keeping search params; cover the handle comparison with a unit test in `src/lib/`; verify with `npm run test -w webapp`
- [ ] 2.2 Add a `fix:` line under `## [Unreleased]` in `apps/web/CHANGELOG.md` (old links keep working after a rename)

## 3. Admin console

- [ ] 3.1 When an emcee, battle, event, location or league is renamed, also refresh its old path on the site; verify with a unit test of the path list
- [ ] 3.2 Add a `fix:` line under `## [Unreleased]` in `apps/admin/CHANGELOG.md`

## 4. Verify

- [ ] 4.1 Run `npm run typecheck` and `npm run test` from the root; both pass
- [ ] 4.2 Locally (`npx supabase start`), rename an emcee in the admin and open its old address on the site; it redirects to the new one
