# Design

## Context

Supabase Auth issues access tokens that stay valid for up to an hour. Deleting sessions or setting `banned_until` stops sign-ins and refreshes, but PostgREST only checks a token's signature, so a blocked user could go on writing until it expires. "Immediately" therefore needs a check in the database.

## Decisions

**One SQL function, not the edge function.** `set_user_blocked(p_user_id, p_blocked)` is security definer with its own role checks. In one transaction it sets `profiles.blocked_at`, sets `auth.users.banned_until` (100 years ahead, or null) and deletes the account's `auth.sessions` (refresh tokens cascade). An edge function would need three calls that can half fail. `postgres` has the needed rights on the hosted project (checked 2026-12-29). `infinity` is not used because the auth service cannot read it.

**A check before every request.** PostgREST's `db_pre_request` runs `refuse_blocked_user()`, which raises `account_blocked` (42501, answered 403) when the caller's profile is blocked. It is one choke point for every table and function, present and future. Visitors skip the lookup, and for a signed-in caller it is one primary-key read. Adding a condition to each policy was rejected: dozens of places, and security definer functions would be missed.

**What does not go through PostgREST.** `is_admin()`, `is_superadmin()` and `current_user_role()` ignore blocked accounts, which covers storage and realtime policies for admins. `has_avatar_room()` refuses blocked accounts, so no uploads. Edge functions read the caller through the auth service, which refuses a token whose session is gone. A blocked admin's already open realtime channel can hold until its token expires; it carries no lyrics, and the console signs out at its next request.

**`blocked_at` cannot be edited directly.** A trigger refuses a change made as `anon` or `authenticated`; inside the security definer function the current role is the owner. The console reads it from `profiles`, which only the owner and admins can read.

**Clients recognise the refusal in the client's `fetch`.** `isAccountBlockedResponse` (`@battlerapph/utils`) reads a 403's body. Each app wraps the `fetch` it gives supabase-js, signs out on this device only, and the website then reloads its data as a visitor. The website also re-reads the signed-in profile every minute while visible and on returning to the tab. A realtime channel per user was rejected: it needs an open socket per signed-in visitor (the plan allows 200) to save under a minute, while the server already refuses everything.

**Console UI.** Block sits with the row's other actions as an outlined red button, so it does not read as a second Delete; a blocked row shows Unblock and a red "Blocked" badge beside its role. Both confirm first.

## Risks

- `refuse_blocked_user()` runs on every request, so an error in it would take the site down. It is tiny, tested in the migration replay, and checked on the hosted project right after applying. Undo with `alter role authenticator reset pgrst.db_pre_request; notify pgrst, 'reload config'`.
- A blocked person can sign up with another email. Blocking by IP would hit shared Philippine mobile addresses.
- Deleting a blocked account frees its email to sign up again.
