# Proposal

> **Planned on 2026-12-06.** Ships on the website and the server before the
> mobile app's accounts phase (`mobile-app-accounts`). Both app stores reject
> apps that let people create an account but give them no way to delete it
> from inside the app. The mobile app reuses the server part of this change.
> `design.md` and `tasks.md` are still to be written.

## Why

People can create a Battle Rap PH account but cannot remove it. Only a superadmin can delete an account, through the admin console. Users should be able to leave on their own. The Apple App Store and Google Play also require self-service deletion for any app that offers sign-up, so the mobile app cannot add accounts until this exists.

## What Changes

- `/account/settings` gains a "Delete account" section for signed-in users. To confirm, the user types their username, which works for email, Google and Apple accounts alike since there is no password to ask for.
- A new edge function deletes the caller's own account with the service key. It only ever acts on the account behind the caller's session; there is no way to name another user.
- What deletion removes:
  - the sign-in identity and the profile
  - every annotation the user wrote (the database already cascades this)
  - the link between the user and their feedback: the feedback stays for the admins but loses its author and its recorded IP address
  - the user's name as creator or editor of content records (already set to empty by the database)
- Admins and superadmins cannot delete their own accounts. They are told to ask a superadmin to lower their role first, so the last superadmin can never lock everyone out.
- After deletion the user is signed out on that device and sees a confirmation. Their other devices lose access when their sessions next refresh.
- An account that signed in with Apple has its Apple sign-in revoked as part of deletion, as Apple requires. This depends on `apple-sign-in`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `user-accounts`: adds self-service account deletion, what it removes, and the rule that admins and superadmins cannot delete themselves.

## Impact

- `supabase/`: a new edge function (for example `delete-account`). A migration clears `ip_address` and `created_by` on the user's feedback before the auth user is deleted, either through a function the edge function calls or a trigger on profile delete, with a check in `tools/src/migration-checks/`.
- `apps/web`: a delete section and confirmation on `/account/settings`, and a call in the data layer (in `packages/data` once `shared-data-package` lands).
- No change to the admin console's existing superadmin delete.
- Apple token revocation needs the Apple sign-in key as an edge-function secret, shared with `apple-sign-in`.
