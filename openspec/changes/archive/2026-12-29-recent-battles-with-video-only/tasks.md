# Tasks

## 1. Database

- [x] 1.1 Add a migration that recreates `web_search_battles` with `and (p_sort is distinct from 'recent' or b.youtube_id is not null)` in `candidates`; verify with a migration check in `tools/src/migration-checks` that the recent sort leaves out a battle without a video and most viewed keeps it, and `npm run test` passes
- [x] 1.2 Apply the migration to the remote Supabase project with `npx supabase db push` and verify `/battles?sort=recent` data no longer starts with battles that have no video

## 2. Verification

- [x] 2.1 Run `npm run typecheck` and `npm run test` from the root and verify both pass

## Workflow follow-up

- Archive the change once verified.
