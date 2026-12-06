# Proposal

> **Planned on 2026-12-06.** Ships on the website before the mobile app's
> accounts phase (`mobile-app-accounts`), which adds the native Apple button.
> `design.md` and `tasks.md` are still to be written.

## Why

The iOS app will offer Google sign-in, and Apple requires apps that offer a third-party sign-in to also offer Sign in with Apple. Many people who use it choose "Hide my email", so their account has a relay address and no password. If only the app offers Apple, those people cannot sign in on the website at all. Adding Apple to the website first keeps one account working everywhere.

## What Changes

- The website's account dialog offers "Continue with Apple" on both the "Sign in" and "Create account" tabs, next to Google.
- Apple sign-in creates or reuses an account the same way Google does. A new account gets a generated username and role `user`, and the name comes from Apple when Apple supplies it (only on the first sign-in).
- An account created with Apple, including one with a hidden relay email, can sign in on the website and in the app.
- The Supabase project enables the Apple provider. This is set in the Supabase dashboard and the Apple Developer account, not in code.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `user-accounts`: the account dialog offers Apple alongside Google and email, and adds an Apple sign-in requirement.

## Impact

- `apps/web`: an Apple button in the account dialog and an auth call in the data layer.
- Supabase Auth: the Apple provider enabled with a Services ID, key and team id. The redirect URL is added for the website (and later for the app).
- Apple Developer Program membership (paid) is needed for both this and the iOS app.
- The Apple signing key is also needed by `account-deletion` to revoke Apple sign-in on deletion. Store it once, as an edge-function secret.
