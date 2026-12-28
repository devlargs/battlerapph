# Tasks

## 1. Auth setting

- [x] 1.1 Add a check to `tools/src/migration-checks/auth-config.mjs` that `[auth.email]` keeps `enable_confirmations = false`; verify with `npm run test`
- [x] 1.2 Push only `enable_confirmations = false` to the hosted project; verify with `supabase config diff` that nothing else changed
- [x] 1.3 Create a throwaway account on the hosted project through the sign-up call the site uses; verify it returns a session and can save its username, then delete the account
- [x] 1.4 Update the Auth section of `supabase/CLAUDE.md` and add the line to `supabase/CHANGELOG.md`
- [x] 1.5 Reload the profile after sign-up in `useRegister`; verify with a test where the profile loaded before the username was saved

## 2. Whole-repo checks

- [x] 2.1 Run `npm run test` and `npm run typecheck` from the root; both pass
