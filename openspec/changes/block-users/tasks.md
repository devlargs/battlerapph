# Tasks

## 1. Database

- [ ] 1.1 Migration: `blocked_at` and its guard, `set_user_blocked`, `refuse_blocked_user` as the pre-request check, role helpers and `has_avatar_room`
- [ ] 1.2 Migration check covering who may block whom, sessions, the pre-request check, lost admin rights and unblocking
- [ ] 1.3 Apply to the hosted project and check it with a throwaway account

## 2. Shared code

- [ ] 2.1 `isAccountBlockedResponse` in `packages/utils`, with tests
- [ ] 2.2 `signInWithPassword` in `packages/data` says the account is blocked, with a test

## 3. Admin console

- [ ] 3.1 Block and Unblock on the Users page with the "Blocked" badge, with tests
- [ ] 3.2 Blocked admins: sign-in message and sign-out of an open console

## 4. Website

- [ ] 4.1 Sign out a blocked user from an open page, with the message, with a test
- [ ] 4.2 Message after returning from Google

## 5. Finish

- [ ] 5.1 Changelogs and `CLAUDE.md` files
- [ ] 5.2 `npm run test`, `npm run typecheck` and lint pass
