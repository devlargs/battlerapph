# Tasks

## 1. Database: anonymise feedback on profile delete

- [x] 1.1 Add migration `supabase/supabase/migrations/20261210000000_delete_account_feedback.sql`: a BEFORE DELETE trigger on `public.profiles` that sets `ip_address = ''` and `created_by = null` on that profile's `feedbacks` rows
- [x] 1.2 Add `tools/src/migration-checks/account-deletion.mjs`: deleting a profile keeps its feedback, with no author and no IP; other users' feedback is untouched; and deleting the auth user removes its annotations
- [x] 1.3 Register the new check in `tools/src/verify-migrations.mjs` and run `npm run test` from the root

## 2. Edge function: delete-account

- [x] 2.1 Add `supabase/supabase/functions/delete-account/index.ts`: resolve the caller with `callerId`, return 401 without a session, ignore any user id in the body
- [x] 2.2 Refuse admin and superadmin with 403 and the code `account_delete_staff`
- [x] 2.3 Require the body `username` to equal the caller's `profiles.username` exactly; otherwise return 400 and delete nothing
- [x] 2.4 Delete the caller with `service.auth.admin.deleteUser` and return success

## 3. Data layer

- [x] 3.1 Add `deleteAccount(username)` to `packages/data/src/queries/auth.ts`: invoke `delete-account` with the session, map a `account_delete_staff` error to a `DataError` the UI can show, then sign out locally

## 4. Website UI

- [x] 4.1 Add a "Delete account" section to `apps/web/src/components/AccountSettings.tsx`, shown only to signed-in users
- [x] 4.2 Keep the delete button disabled until the typed text equals the username exactly
- [x] 4.3 Show "Ask a superadmin to change your role before deleting your account." for admin and superadmin
- [x] 4.4 After success, show "Your account has been deleted" and stay signed out

## 5. Tests

- [x] 5.1 Unit-test the confirmation rule (exact match, case-sensitive, empty input) in a pure helper with Vitest, and confirm it fails before the helper exists
- [x] 5.2 Add a `packages/data` test for `deleteAccount` error mapping

## 6. Apple revocation (blocked)

- [ ] 6.1 Revoke the Apple authorisation for accounts with an Apple sign-in, and log but do not fail when revocation fails. BLOCKED: depends on the `apple-sign-in` change, and needs an Apple key as an edge-function secret, which needs the owner's permission before it is added.

## 7. Release notes and verification

- [x] 7.1 Add plain-language `## [Unreleased]` lines in `apps/web/CHANGELOG.md` and `supabase/CHANGELOG.md`
- [x] 7.2 Run `npm run typecheck`, `npm run test`, `npm run lint` and `npm run build` from the root and confirm they pass
- [ ] 7.3 Run the web app and check `/account/settings` for a signed-in user and for a staff account
