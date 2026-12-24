# Tasks

## 1. Database

- [x] 1.1 Add migration `approve_line_correction(text)` (admin check, row locks, stale/not-pending/invalid errors, line text replace, rhyme tags for the line removed, revision bump, feedback approved); grant to `authenticated`, revoke from `anon`. Verify with a new `tools/src/migration-checks/line-corrections.mjs` covering approve, stale, not pending, non-admin and rhyme-tag removal (`npm run test -w battlerapph-tools`).
- [x] 1.2 Update `supabase/CLAUDE.md` (submit contract, feedback without reCAPTCHA, verse content shape, approval function) and `supabase/CHANGELOG.md`.

## 2. Edge function

- [x] 2.1 `submit`: reCAPTCHA only for contact; validate verse content (shape, 1–1,000 chars, changed); check the line exists and matches `original` (409); refuse a duplicate pending correction (409). Verify with `deno check` when available, otherwise by review against the spec.

## 3. Data package

- [x] 3.1 Add `submitLineCorrection`, `validateLineCorrection`, `LINE_CORRECTION_MAX_LENGTH` and the result type; export them from the index. Verify with tests in `packages/data/src/__tests__/` for each result mapping and validation (`npm run test -w @battlerapph/data`).

## 4. Website

- [x] 4.1 Add `useAuthPrompt` store; make `AppShell` use it for its sign-in dialog. Verify that `AppShell.test.tsx` passes.
- [x] 4.2 Add a `useLineCorrections` hook (pending ids, send, error messages); restore the watch-sidebar correction panel and the line's pen button and "Pending review" badge. Verify in the browser that signed-out shows "Sign in to submit", and that the typecheck passes.
- [x] 4.3 Battle page: a pen button per transcript line opening `LineCorrectionDrawer`, with the same sign-in gate, errors and pending badge. Verify that the typecheck passes and that clicking the pen does not seek.
- [x] 4.4 Copy: the Submissions & contact dialog and the sign-in dialog say corrections are sent from a transcript; update `apps/web/CLAUDE.md` and `apps/web/CHANGELOG.md`.

## 5. Admin

- [x] 5.1 `api/feedbacks.ts`: `useApproveLineCorrection` calling the RPC and mapping its error keys. `FeedbackModal`: a verse branch with battle name, timestamp, current vs suggested diff, an annotations/rhyme-tags note and "Approve and apply". Add `apps/admin/CHANGELOG.md`. Verify with `npm run typecheck -w battlerapph-admin` and the admin tests.

## 6. Integration

- [x] 6.1 Root `npm run test` and `npm run typecheck` pass; apply the migration to the hosted project and deploy `submit`.

## Workflow follow-up

- Archive the change once verified, and commit to `staging`.
