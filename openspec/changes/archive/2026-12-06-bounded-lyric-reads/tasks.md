# Tasks

## 1. Database

- [x] 1.1 Add migration `20261206000900_bounded_lyric_reads.sql`: column grants on `battles`, revoke `battle_lines`, definer web functions, `admin_battle_texts`, definer `save_battle` with an admin check, `save_battle_verses` without reading `rhyme_tags`; verify `npm run test -w battlerapph-tools` replays it
- [x] 1.2 Add checks in `tools/src/migration-checks/lyric-reads.mjs` (anon/user refused on lyric columns and `battle_lines`, non-lyric columns readable, web functions still return lyrics as anon, admin RPC works and is refused for users and above 100 ids, admin can save verses); verify they fail before the migration and pass after
- [x] 1.3 Document the column-grant rule in `supabase/CLAUDE.md` and add a `supabase/CHANGELOG.md` entry

## 2. Admin console

- [x] 2.1 Read `verse`, `verses`, `rhyme_tags` through `admin_battle_texts` in `apps/admin/src/api/battles.ts`; verify admin typecheck, lint, tests and build pass, and the battle list and verse editor load as an admin against the hosted project
- [x] 2.2 Add an `apps/admin/CHANGELOG.md` entry

## 3. Rollout

- [x] 3.1 Apply the migration to the hosted project and verify with curl that anon `battles?select=verses` and `battle_lines` are refused while `web_battle_detail` still returns lyrics

## Workflow follow-up

- Archive the change once verified.
