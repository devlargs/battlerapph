# Design

## Context

Google sign-in is already wired end to end: `packages/data/src/queries/auth.ts`
calls `signInWithOAuth` with `provider: 'google'`, `GoogleButton` and
`useLoginWithGoogle` render it in the account dialog (`AuthOverlay`), and the
`handle_new_user` trigger (`20261202000000_core_schema.sql`) creates the profile.
The trigger maps the auth provider to the `signed_in_via` enum, which today has
`DEFAULT`, `GOOGLE`, `REDDIT`, `FACEBOOK` and no Apple value. `supabase/config.toml`
already has an `[auth.external.apple]` block, disabled. See `proposal.md` for why,
and `specs/user-accounts/spec.md` for the requirements.

## Goals / Non-Goals

**Goals:**
- Apple appears next to Google on both tabs of the account dialog, with the same
  redirect-back behaviour.
- An Apple account is recorded as `APPLE` in `signed_in_via`, so it can be told
  apart from Google accounts (and so `account-deletion` can find it for revocation).
- Apple sign-up works with a private relay email and without a name.

**Non-Goals:**
- The native Apple button in the mobile app (`mobile-app-accounts`).
- Apple token revocation on account deletion (`account-deletion`, task 6.1).
- Linking one account to several providers. An Apple sign-in with an email that
  already has an account follows Supabase's default account linking, as Google does.

## Decisions

**1. Add `APPLE` to `signed_in_via` in a new forward-only migration.**
`alter type ... add value if not exists 'APPLE'`, then re-create `handle_new_user`
with an `apple` branch. Alternative considered: store Apple accounts as `DEFAULT`
and tell them apart by `auth.users.raw_app_meta_data`. Rejected: the profile's own
column is what the admin console and `account-deletion` already read, and the enum
is the established place for this.

**2. Use `signInWithOAuth({ provider: 'apple' })` with the same `redirectTo` as Google.**
This keeps the redirect back to the page the visitor left, and needs no new code path.
Put it in `packages/data/src/queries/auth.ts` next to `signInWithGoogle`, because the
rule belongs with the shared data layer, not in the web app.

**3. Mirror `GoogleButton` with an `AppleButton` and a `useLoginWithApple` hook.**
The label is always "Continue with Apple" on both tabs, as the spec says. Apple's
sign-up and sign-in are the same OAuth flow, so the variant prop is not needed.
Alternative: one generic social-button component. Deferred: two providers do not
yet justify the abstraction, and the Google button is working code we should not
churn in this change.

**4. Keep `supabase/config.toml` as the record of the provider.**
Set `[auth.external.apple]` to `enabled = true` with `client_id` from
`env(SUPABASE_AUTH_EXTERNAL_APPLE_CLIENT_ID)`, matching the Google block. The secret
stays `env(SUPABASE_AUTH_EXTERNAL_APPLE_SECRET)`. Reason: `supabase config push`
would otherwise switch the provider off on the hosted project. Alternative: leave
it disabled and configure only in the dashboard. Rejected for that reason.

**5. Name handling stays in the existing trigger.**
Apple supplies a name only on the first sign-in, and Supabase passes it through
user metadata. `handle_new_user` already reads `full_name`, `name`, `given_name` and
`family_name`, so no change is needed beyond the provider branch. If Apple sends no
name, first and last name stay blank and the username is generated from the email
(`generate_username` works with relay addresses).

## Risks / Trade-offs

- [Apple's client secret is a JWT that expires (at most six months)] → Document the
  rotation date next to the secret in the owner's env repo; a sign-in outage is the
  symptom if it lapses.
- [Apple may return no name, or Supabase may not map it to `full_name`] → Checked in
  the end-to-end task; the username fallback keeps sign-up working either way.
- [Enabling in `config.toml` makes `config push` need the Apple env vars] → The
  owner already sets the Google variables for the same push, so this is the same step.
- [Migration changes an enum] → `add value if not exists` is additive; no existing
  row changes. The replay check in `tools/src/migration-checks/` covers it.

## Migration Plan

1. Land the migration and the replay check (`npm run test`).
2. Apply the migration to the hosted Supabase project (it is additive and can be
   reverted only by a new forward migration, so apply it after the check passes).
3. Ship the web change. The Apple button calls the provider, so until step 4 it fails
   with a provider-disabled error. Ship step 3 only once step 4 is done.
4. Owner enables Apple in the Supabase dashboard with the Services ID, key and team id,
   and adds the website redirect URL in the Apple Developer account.
5. Rollback: remove the button (web revert). The enum value stays; it is harmless.

## Open Questions

None that change the specs, the approach or the task breakdown. Whether Supabase
passes Apple's first-sign-in name in `full_name` is verified by task 4.2, and a
different answer only changes which fallback the trigger uses.
