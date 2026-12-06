# Tasks

## 1. Database

- [x] 1.1 Add migration `20261206000800_limit_annotation_writes.sql`: guard trigger (line exists, span fits, 30/hour and 500 total for non-admin users, advisory lock), `body` check of 1–1000, index `(created_by, created_at)`, `web_battle_annotations` capped at the 500 newest; verify `npm run test -w battlerapph-tools` replays it
- [x] 1.2 Update the existing annotation checks to insert against real lines, and add checks: missing line rejected, span past the end rejected, emoji line accepted, 1,001-character body rejected, 31st insert in an hour rejected, 501st total rejected, admin not limited, list capped at 500 newest; verify they fail without the migration and pass with it
- [x] 1.3 Document the annotation limits in `supabase/CLAUDE.md` (security invariants) and add a `supabase/CHANGELOG.md` line

## 2. Web app

- [x] 2.1 Map 54000 errors to `rate_limited` / `limit_reached` in the annotation service and hook, with a unit-tested pure error mapper; verify `npm run test -w webapp`
- [x] 2.2 Cap both annotation textareas at 1,000 characters and show the two limit messages; add a `apps/web/CHANGELOG.md` line; verify typecheck and build

## 3. Rollout

- [x] 3.1 Run `npm run typecheck`, `npm run test`, `npm run lint` and `npm run build` from the root and confirm they pass
- [x] 3.2 Push the migration to the hosted project and confirm live that the trigger exists and the 31st insert in an hour by a test user is rejected (cleaning up the test user and rows)

## Workflow follow-up

- Archive the change once implemented and verified.
- Commit to `staging` with a message ending in `fixes #10`.
