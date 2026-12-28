# Tasks

## 1. Admin console

- [x] 1.1 Offer "Set password" on a superadmin's own row and save it through their session; verify with component tests (own row by role, own save, other account, refusal)
- [x] 1.2 Add the changelog line and update `apps/admin/CLAUDE.md`; verify by reading the diff

## 2. Website

- [x] 2.1 Remove the "Password" section, `setOwnPassword`, their tests, changelog line and docs; verify that a search finds no reference left

## 3. Whole-repo checks

- [x] 3.1 Run `npm run test`, `npm run typecheck` and the admin's lint and prettier; all pass
- [x] 3.2 Set an own password in the running console against the hosted project; the old one stops working and the new one signs in
