# Tasks

## 1. Supabase

- [x] 1.1 Add the migration for the `avatars` bucket, its policies and the username rule; verify with a check in `tools/src/migration-checks/`
- [x] 1.2 Remove a user's pictures in `delete-account` and `admin-users`; verify the functions type-check
- [x] 1.3 Push the migration, deploy both functions, and verify against the hosted project with a throwaway account

## 2. Shared packages

- [x] 2.1 Add the username rule to `packages/utils`; verify with tests
- [x] 2.2 Add picture, username and password calls to `packages/data`; verify with tests

## 3. Website

- [x] 3.1 Replace the avatar link with the menu, and list the three links in the small-screen menu; verify with tests
- [x] 3.2 Split settings into the three pages and point feedback and privacy links at them; verify with tests
- [x] 3.3 Build the picture, username and password sections; verify with tests
- [x] 3.4 Make `#delete-account` work signed in and signed out; verify with tests
- [x] 3.5 Use the username rule at sign-up and update the privacy policy

## 4. Finish

- [x] 4.1 Update changelogs, `apps/web/CLAUDE.md` and `supabase/CLAUDE.md`
- [x] 4.2 `npm run test` and `npm run typecheck` pass from the root
- [x] 4.3 Look at the menu and pages in the running website at phone and desktop widths
