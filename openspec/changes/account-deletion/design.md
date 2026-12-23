# Design

## Context

See proposal.md for why, and specs/user-accounts/spec.md for the requirements.

Accounts are Supabase Auth users. `profiles.id` references `auth.users` with
`on delete cascade`. `line_annotations.created_by` cascades, so deleting a
profile removes the annotations it wrote. `feedbacks.created_by` is
`on delete set null`, so feedback keeps its row when the profile goes. Only the
feedback's `ip_address` (text, not null default '') still points at the person
after that, so it has to be cleared. Content records already set `created_by`
to null on profile delete.

Sign-in is email/password and Google today. Apple sign-in is a separate planned
change (`apple-sign-in`) with no code yet, so there is nothing to revoke against
yet.

Edge functions follow `supabase/supabase/functions/admin-users`: `serve()`,
`requireRole`/`callerId` from `_shared/http.ts`, and a service-role client.
Web data access goes through `packages/data`, which has `signOut` in
`queries/auth.ts`.

## Goals / Non-Goals

**Goals:**
- A signed-in `user` can delete their own account from `/account/settings`.
- The database, not the client, decides what is anonymised, so the rule holds
  for any caller.
- The deletion endpoint acts only on the caller and refuses staff.

**Non-Goals:**
- Apple token revocation. It needs the `apple-sign-in` change and an Apple key
  stored as an edge-function secret. Both are open decisions, so it is a
  blocked task, not part of this change.
- Changing the admin console's superadmin delete. It stays as it is.
- Data export before deletion.

## Decisions

**Anonymise feedback in the database with a BEFORE DELETE trigger on `profiles`.**
The trigger clears `ip_address` and `created_by` on that user's feedback rows
in the same transaction as the profile delete. Alternative: have the edge
function run an update and then delete the user. That splits the work across
two statements, and a failure in between leaves a deleted account whose IP is
still stored. The trigger also covers any future path that deletes a profile.

**Edge function `delete-account` takes no user id.** It resolves the caller from
the session JWT (`callerId`) and deletes `callerId` with the Auth admin API.
Anything else in the body is ignored. Alternative: an `action`/`userId` shape
like `admin-users`. Rejected, because the spec forbids naming another user.

**Refuse staff in the function, not just the UI.** The function reads
`profiles.role` and returns 403 with the code `account_delete_staff` for admin
and superadmin. The site's message is driven by that code. The UI also hides
nothing based on role, so the server rule is the only enforcement.

**Re-check the typed username on the server.** The UI requires the typed
username to match. The function also takes `username` in the body and compares
it with `profiles.username` for the caller, so a stale or hand-crafted request
cannot delete without the match. Matching is exact and case-sensitive, as the
spec says "exactly".

**Web calls go through `packages/data`.** Add `deleteAccount(username)` in
`queries/auth.ts`. It invokes the function with the session, then calls the
existing `signOut`. The component keeps no Supabase imports.

## Risks / Trade-offs

- [Deletion is irreversible] → Two checks: the typed username in the UI and the
  same check on the server. No undo.
- [Apple users are not revoked yet] → Until `apple-sign-in` lands, an Apple
  account would be deleted without revocation. Apple sign-in is not offered on
  the website yet, so no such account can exist. Revisit before the mobile
  accounts phase.
- [Trigger ordering with the FK set-null] → The trigger runs first and clears
  the IP. The FK then sets `created_by` to null. Both fire in one transaction.

## Migration Plan

1. Apply migration `20261210000000_delete_account_feedback.sql` to the remote
   Supabase project with the Supabase CLI (`supabase db push` from `supabase/`).
2. Deploy `delete-account` with `supabase functions deploy delete-account`.
3. Ship the web change. Rollback: drop the trigger and the function; the
   profile delete still works without the trigger.

## Open Questions

None that change the specs or the task breakdown. The Apple revocation task is
blocked on a decision, recorded in tasks.md.
