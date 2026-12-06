# Tasks

## 1. Enforce the minimum

- [x] 1.1 Set `minimum_password_length = 8` in `supabase/supabase/config.toml`; verify with the new check below
- [x] 1.2 Push only that property to the hosted project (`supabase config push` from a config that declares just it); verify that `/auth/v1/signup` with a 7-character password returns 422 `weak_password`
- [x] 1.3 Add a check in `tools/src/migration-checks/` that fails when `config.toml` allows fewer than 8 characters; verify it fails at 6 and passes at 8 with `npm run test -w battlerapph-tools`

## 2. Docs and gates

- [x] 2.1 Update the Auth section of `supabase/CLAUDE.md` (password rule, the hosted project's real confirmation setting); verify by reading it
- [x] 2.2 Run `npm run test`, `npm run typecheck`, `npm run lint` and `npm run build` from the root; all pass

## Workflow follow-up

- Archive the change, then commit to `staging` locally with `fixes #15`.
