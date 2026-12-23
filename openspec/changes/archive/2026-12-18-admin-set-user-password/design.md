# Design

## Context

Auth users can only be changed with the service role key, which lives only in
edge functions. `admin-users` already creates and deletes auth users and
requires a superadmin for the whole function.

## Goals / Non-Goals

**Goals:** let admins give a locked-out user a new password from the console,
without letting an admin take over a more privileged account.

**Non-Goals:** emailing the new password, forcing a change on next sign-in,
signing the user out of existing sessions (the Auth admin API has no
per-user sign-out; their sessions expire as usual).

## Decisions

- **Same function, new action.** `admin-users` gets `{ action: 'set-password',
  userId, password }`. The role gate moves per action: `create`/`delete`
  require `superadmin`; `set-password` requires `admin` or `superadmin`, then
  loads the target's `profiles.role`. A non-superadmin may only target `user`
  accounts (403 otherwise). A missing profile is a 404. The caller's own id is
  a 400. Password length reuses `MIN_PASSWORD_LENGTH` (8) and the 200 cap from
  `requireString`. The change goes through
  `service.auth.admin.updateUserById(userId, { password })`.
  Alternative: a separate function — rejected, it would duplicate the auth and
  CORS plumbing for one call.
- **Console UI.** A small Mantine `Modal` (`SetPasswordModal`) with password
  and confirm fields, opened by a **Set password** button in the row actions.
  It is shown when the row is not yours and either you are a superadmin or the
  row's role is `user`. It does not go into the Update drawer, which edits
  profile fields through RLS and has different permissions.

## Risks / Trade-offs

- An admin can take over any `user` account → acceptable; admins already
  moderate content and this is the requested feature. Admin accounts stay
  protected unless the caller is a superadmin.
