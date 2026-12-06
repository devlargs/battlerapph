# Tasks

## 1. Database

- [x] 1.1 Add migration `20261206001300_submission_rate_limits.sql`: `submission_limit`, `submissions_guard` trigger on `contacts` and `feedbacks`, and the two `(ip_address, created_at)` indexes; verify it replays in `npm run test`.
- [x] 1.2 Add `tools/src/migration-checks/submission-limits.mjs`: limits per kind, user and IP, trigger raises 54000, anon/authenticated cannot execute `submission_limit`, indexes exist; verify it fails without the migration and passes with it.
- [x] 1.3 Apply the migration to the hosted project with `supabase db push`; verify with `supabase migration list`.

## 2. Edge function

- [x] 2.1 Reorder `submit/index.ts`: validate, resolve caller, call `submission_limit`, then reCAPTCHA; map SQLSTATE 54000 to 429; verify by reading the diff and deploying.
- [x] 2.2 Change `clientIp` in `_shared/http.ts` to prefer `cf-connecting-ip`, then `sb-forwarded-for`; verify against the hosted gateway.
- [x] 2.3 Deploy `submit` and check on the hosted project: 6th contact from an IP and 11th feedback from a user answer 429 without a siteverify call (log line); a spoofed `x-forwarded-for` still gets 429. Clean up the test rows and test user.

## 3. Docs and gates

- [x] 3.1 Update `supabase/CLAUDE.md` (security invariants, `submit` row) and add an `## [Unreleased]` line to `supabase/CHANGELOG.md`.
- [x] 3.2 Run `npm run typecheck`, `npm run test`, `npm run lint` and `npm run build` from the root; all pass.

## Workflow follow-up

- Archive the change with `/openspec-archive` once verified.
