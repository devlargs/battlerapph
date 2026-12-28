# Tasks

## 1. Auth setting

- [ ] 1.1 Add a check to `tools/src/migration-checks/auth-config.mjs` that `[auth.email]` keeps `enable_confirmations = false`; verify with `npm run test`
- [ ] 1.2 Push only `enable_confirmations = false` to the hosted project; verify with `supabase config diff` that nothing else changed
- [ ] 1.3 Create a throwaway account on the hosted project through the sign-up call the site uses; verify it returns a session and can save its username, then delete the account
- [ ] 1.4 Update the Auth section of `supabase/CLAUDE.md` and add the line to `supabase/CHANGELOG.md`

## 2. Whole-repo checks

- [ ] 2.1 Run `npm run test` and `npm run typecheck` from the root; both pass
