# Proposal

## Why

A superadmin cannot change their own password in the admin console: the Users page hides "Set password" on their own row. The form was added to the website's settings page by mistake; it was meant for the console.

## What Changes

- On the console's Users page, a superadmin gets "Set password" on their own row too.
- An admin who is not a superadmin still cannot set their own password there. Setting other accounts' passwords works as before.
- The website's "Password" section on `/account/settings` is removed.

Out of scope: "forgot password" emails, and the `admin-users` function, which keeps refusing the caller's own account.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `user-management`: a superadmin can set their own password from the Users page.
- `user-accounts`: the website's own-password form is removed.

## Impact

- `apps/admin`: `UsersTable`, `SetPasswordModal`, `api/users.ts`.
- `apps/web`, `packages/data`: the section and its data function are deleted.
- No migration, edge function, dependency or environment variable.
