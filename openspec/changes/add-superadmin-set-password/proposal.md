# Proposal

## Why

A superadmin has no way to change their own password: the admin console's Users page refuses it on their own row, and the website offers nothing. Today it takes direct access to Supabase.

## What Changes

- `/account/settings` on the website gets a "Password" section, shown only when the signed-in account is a superadmin.
- The section opens a form with a new password and its confirmation, and saves it to the signed-in account.
- The form has no way to name another account, so it cannot change anyone else's password.

Out of scope: a password form for users and admins, "forgot password" emails, the mobile app, and the console's Users page, where a superadmin can still set another account's password.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `user-accounts`: a superadmin can set their own password from the settings page.

## Impact

- `packages/data`: a function that sets the signed-in account's password.
- `apps/web`: a new section on the settings page.
- No migration, edge function, dependency or environment variable.
