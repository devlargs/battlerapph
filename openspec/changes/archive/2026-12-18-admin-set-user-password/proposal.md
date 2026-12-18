# Proposal

## Why

A user who forgets their password has no way back in unless they can use the
email reset flow. Admins need to set a new password for them from the Users
page in the console.

## What Changes

- Users page: a **Set password** action on account rows opens a dialog with a
  new password and confirmation (8–200 characters). Saving sets the password at
  once; the user signs in with it.
- Superadmins can set the password of any other account. Admins who are not
  superadmins can set it only for accounts with the `user` role (setting an
  admin's password would hand over that admin account).
- Nobody sets their own password from this page.
- The `admin-users` edge function gains a `set-password` action that enforces
  the rules above server-side. `create` and `delete` stay superadmin only.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `user-management`: adds the requirement for admins setting another account's
  password.

## Impact

- `supabase/supabase/functions/admin-users/index.ts` (new action, role check
  per action), redeployed with the Supabase CLI.
- `apps/admin/src/api/users.ts` (`useSetUserPassword`),
  `apps/admin/src/pages/Users/components/` (button + dialog).
- `supabase/CLAUDE.md`, `apps/admin/CLAUDE.md` edge function notes.
- No migration, no new dependency, no new environment variable.
