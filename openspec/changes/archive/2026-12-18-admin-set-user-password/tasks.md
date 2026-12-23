## 1. Edge function

- [x] 1.1 Add the `set-password` action to `supabase/supabase/functions/admin-users/index.ts` with per-action role checks (create/delete superadmin; set-password admin or superadmin, non-superadmins only on `user` accounts, never yourself, 8–200 characters)
- [x] 1.2 Deploy `admin-users` with the Supabase CLI

## 2. Admin console

- [x] 2.1 Add `useSetUserPassword` to `apps/admin/src/api/users.ts`
- [x] 2.2 Add `SetPasswordModal` and a Set password button in `UsersTable` (hidden on your own row and on admin/superadmin rows for non-superadmins)

## 3. Docs and checks

- [x] 3.1 Update the `admin-users` row in `supabase/CLAUDE.md` and the edge function note in `apps/admin/CLAUDE.md`
- [x] 3.2 Run `npm run typecheck` and `npm run test`
