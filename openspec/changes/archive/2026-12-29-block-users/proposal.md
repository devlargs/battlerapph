# Proposal

## Why

Some users are too aggressive or abusive. Today the only tool against them is Delete, which also removes their annotations and lets them sign up again with the same email. Admins need a way to shut someone out at once that can be undone.

## What Changes

- Admins can block and unblock an account from the Users page. An admin may block `user` accounts; a superadmin any account but their own.
- Blocking ends every session of the account immediately, on every device, and refuses every new sign-in (password or Google) until it is unblocked.
- Access tokens handed out before the block stop working at once, instead of when they expire up to an hour later.
- The website signs a blocked user out, tells them why, and lets them keep browsing as a visitor. The admin console does the same to a blocked admin.
- The Users page marks blocked accounts.

Out of scope: blocking by IP address or device, a reason or an end date for a block, and hiding what the user already contributed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `user-management`: admins block and unblock accounts
- `user-accounts`: what a blocked account can and cannot do

## Impact

- `supabase`: one migration (`profiles.blocked_at`, `set_user_blocked`, a check before every API request, role helpers that ignore blocked accounts), a check in `tools`
- `apps/admin`: Users page, sign-in, session handling
- `apps/web`, `packages/data`, `packages/utils`: sign-in messages and signing out a blocked user
- The mobile app has no accounts yet
- No new dependency or environment variable
