# Tasks

## 1. Database

- [x] 1.1 Add a replay check in `tools/src/migration-checks/apple-sign-in.mjs` that `signed_in_via` has an `APPLE` value and that `handle_new_user` stores an `apple` sign-in as `APPLE`; verify `npm run test` fails before the migration exists
- [x] 1.2 Add the forward-only migration `supabase/supabase/migrations/20261210000100_apple_sign_in.sql` (enum value plus `handle_new_user` apple branch); verify `npm run test` passes, including the new check
- [x] 1.3 Apply the migration to the hosted Supabase project and confirm the `APPLE` enum value exists there; verify with a catalog query against the remote database

## 2. Shared data layer

- [x] 2.1 Add `signInWithApple(redirectTo)` to `packages/data/src/queries/auth.ts`, exported from the package index, calling `signInWithOAuth` with `provider: 'apple'`; verify with a unit test in `packages/data/src/__tests__/` that it passes the provider and redirect and throws `DataError` on error

## 3. Website

- [x] 3.1 Add `useLoginWithApple` in `apps/web/src/hooks/` and an `AppleButton` in `apps/web/src/components/auth/` labelled "Continue with Apple"; verify `npm run typecheck` passes
- [x] 3.2 Show `AppleButton` on both the sign-in and create-account tabs of `AuthOverlay`, beneath Google; verify by running the web dev server and opening both tabs of the account dialog from "Log in", checking the button is present on each
- [x] 3.3 Add a user-facing line under `## [Unreleased]` in `apps/web/CHANGELOG.md`, and one in `supabase/CHANGELOG.md` for the migration; verify both appear under Unreleased

- [ ] 3.4 Show `AppleButton` in `AuthOverlay` again. It was taken out of the dialog on 2026-12-25 because the Apple provider is not set up yet (4.2); `AppleButton`, `useLoginWithApple` and `signInWithApple` stay in the code. Do this together with 4.2 and verify both tabs show the button

## 4. Supabase and Apple configuration

- [x] 4.1 Set `[auth.external.apple]` in `supabase/supabase/config.toml` to `enabled = true` with `client_id` from `env(SUPABASE_AUTH_EXTERNAL_APPLE_CLIENT_ID)`; verify `npm run test` (the auth-config check) still passes
- [ ] 4.2 BLOCKED on the owner: enable the Apple provider in the hosted Supabase Auth settings with the Services ID, key and team id, and add the website redirect URL in the Apple Developer account. Verify by the Auth settings page showing Apple enabled
- [ ] 4.3 BLOCKED on 4.2: sign in with Apple on the deployed website as a new account with a hidden email and as an existing account; verify the profile row has `signed_in_via = 'APPLE'`, a generated username, role `user`, and that a name is stored only if Apple supplied one

## Workflow follow-up

- Archive the change once 4.2 and 4.3 are verified, so `openspec/specs/user-accounts/spec.md` gains the Apple requirements.
