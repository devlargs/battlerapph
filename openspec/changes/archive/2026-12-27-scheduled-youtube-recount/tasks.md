# Tasks

## 1. Database

- [x] 1.1 Add the migration: extensions, private run log, start, claim and save functions, daily schedule; verified by a new `tools/src/migration-checks/youtube-recount.mjs`

## 2. Edge function

- [x] 2.1 Add the batched YouTube read to `videos.ts`; verified by `tools/src/function-checks/youtube.test.mjs`
- [x] 2.2 Add the `recount` action to `index.ts`; verified by the hosted run in 3.2

## 3. Release

- [x] 3.1 Update `supabase/CLAUDE.md` and `supabase/CHANGELOG.md`; `npm run test` and `npm run typecheck` pass
- [x] 3.2 Deploy the function and push the migration; one run started by hand finishes, counts are updated, and a request with an unknown run gets 403

## Workflow follow-up

- Archive the change.
