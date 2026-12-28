# Design

## Context

The `admin-users` edge function sets other accounts' passwords with the service role key and refuses the caller's own. The website holds an ordinary session, and the signed-in user's role is already in the auth store.

## Goals / Non-Goals

**Goals:**
- Changing another account's password is impossible by construction, not by a check.

**Non-Goals:**
- Stopping other roles from changing their own password through the auth API. Supabase allows any session to do that for itself; only the website's form is limited to superadmins.

## Decisions

- **Use the auth service's own-account update (`auth.updateUser`), not the edge function.** It acts on the session's user and takes no user id. Extending `admin-users` would put a user id and the service role key in the path for no gain.
- **`setOwnPassword(password)` in `packages/data`**, beside the other auth calls, throwing `DataError` with the service's message.
- **No current-password field.** A superadmin who signs in with Google may have none, and the auth service does not require it, so a check in the browser could be bypassed.
- **At most 72 characters**, the auth service's limit; the form says so before sending.
- **Same shape as "Delete account"**: a button that opens the form, the shared field styles, above that section. The success message stays in the section.

## Risks / Trade-offs

- [Someone at an unlocked, signed-in superadmin browser can change the password] → The same session already has every superadmin right. Requiring recent sign-in is a project-wide auth setting (`secure_password_change`) that can be turned on later.
