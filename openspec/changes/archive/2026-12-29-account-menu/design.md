# Design

## Context

`profiles` already lets the owner change `username` and `image`. Passwords live in Supabase Auth. Edge functions `delete-account` and `admin-users` delete auth users. The header renders `UserAvatar`.

## Goals / Non-Goals

**Goals:** the avatar menu, three focused account pages, self-service picture, username and password, a deletion address that works signed out.

**Non-Goals:** resetting a forgotten password, setting a password on a Google account, changing email or name, moderating pictures (only the user and the admins see them today), the mobile app.

## Decisions

1. **The menu is a disclosure of links, not `role="menu"`.** They are page links, so Tab, middle-click and screen-reader link lists keep working. Escape closes it and returns focus; a press or focus outside closes it.
2. **Pictures go straight to a public `avatars` bucket under `<user id>/`**, guarded by storage policies. The browser crops to a 320px square first. The bucket takes webp, jpeg and png up to 1 MiB, and an account may hold at most 5 files, so a script cannot fill the storage. Alternative: an edge function; rejected, as policies cover the same rules with less code.
3. **A new file for each upload.** Files are cached for a year, so a changed picture needs a new address. Older files are removed after the profile points at the new one.
4. **Deleting a user removes their files first**, in both functions, through one shared helper. If that fails the account is kept, so no picture is left behind without an owner.
5. **The current password is checked by signing in with it.** The auth service does not ask for it itself. Afterwards other devices are signed out, which also ends the extra session the check made.
6. **Who has a password is read from `signed_in_via = 'DEFAULT'`.**
7. **The username rule is one helper in `packages/utils` and one database trigger.** The trigger only looks at a username being changed by its owner, so old names stay valid.
8. **The deletion steps are in the server HTML** for anyone not known to be signed in, so a store reviewer sees them without an account.

## Risks / Trade-offs

- [The current-password check is in the browser, so a stolen session could skip it] → same as today; the auth service's "secure password change" setting would close it but needs email codes.
- [Changing a username breaks the old public page address] → the form says so.
- [Production answers 503 while maintenance mode is on] → the deletion address works for store reviewers only once it is off.

## Migration Plan

Push the migration, deploy both functions, then ship the website. Rollback: the older website ignores the bucket.
