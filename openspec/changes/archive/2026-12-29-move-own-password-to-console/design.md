# Design

## Context

The console sets other accounts' passwords through the `admin-users` edge function, which uses the service role key and refuses the caller's own account.

## Goals / Non-Goals

**Goals:**
- One "Set password" window for both cases.

**Non-Goals:**
- Changing the edge function.

## Decisions

- **A superadmin's own change uses `auth.updateUser`**, not the edge function. It acts on the session's own account and keeps that session signed in; an admin-side update is not tied to the caller's session.
- **The existing window is reused.** It compares the row with the signed-in user to choose the wording, the length limit (72, the auth service's own) and the call.

## Risks / Trade-offs

- [Someone at an unlocked superadmin browser can change the password] → That session already has every superadmin right, including setting other superadmins' passwords.
