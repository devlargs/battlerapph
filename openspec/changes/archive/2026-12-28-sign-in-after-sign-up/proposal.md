# Proposal

## Why

A person who creates an account with an email and password is told it worked but stays signed out. The site is meant to sign them in straight away, but the hosted Supabase project still asks for email confirmation, so sign-up returns no session. The chosen username is also lost, because saving it needs that session.

## What Changes

- Email confirmation is turned off on the hosted Supabase project, matching `config.toml`. No other hosted setting changes.
- The website reloads the new account's profile once sign-up finishes, so it never keeps the generated username it may have read a moment earlier.
- The repo's checks fail if `config.toml` turns email confirmation back on.

Out of scope: the sign-up form's look, Google sign-in, a sign-up CAPTCHA (issue #15), and accounts created before this change that never confirmed their email.

Trade-off: anyone can create an account with an email address they do not own. The `user-accounts` spec already accepts this.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `user-accounts`: email sign-up returns a signed-in session from the auth service itself, and the chosen username is kept.

## Impact

Hosted Supabase auth settings, `apps/web/src/hooks/useRegister.ts`, `tools/src/migration-checks/auth-config.mjs`, `supabase/CLAUDE.md` and both changelogs. No schema or dependency changes.
