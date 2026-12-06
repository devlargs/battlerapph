# Proposal

## Why

Issue #15: the sign-up form asks for at least 8 characters, but the auth
server accepts 6, so a scripted sign-up that skips the form gets the weaker
rule. The server, not the form, has to enforce the minimum.

## What Changes

- The auth server rejects passwords shorter than 8 characters on sign-up and
  password change (`supabase/supabase/config.toml` `minimum_password_length = 8`,
  pushed to the hosted project). This matches the web form and `admin-users`.
- A `npm run test` check keeps `config.toml` at 8 or more.
- `supabase/CLAUDE.md` records the rule and what the hosted project actually has
  for email confirmation.

Out of scope, waiting on the owner (see issue #15):
- CAPTCHA on sign-up/sign-in. Supabase Auth supports only hCaptcha or Turnstile,
  which would be a new third party with new env vars.
- Turning email confirmation on in `config.toml`. The `user-accounts` spec says a
  new account is signed in straight away with no confirmation step.

## Capabilities

### New Capabilities

### Modified Capabilities
- `user-accounts`: the server enforces the 8-character password minimum, not just the form.

## Impact

`supabase/supabase/config.toml`, the hosted project's auth settings,
`tools/src/migration-checks/`, `supabase/CLAUDE.md`. No app code changes: the web
form already requires 8.
