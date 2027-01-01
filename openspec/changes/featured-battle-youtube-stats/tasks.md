# Tasks

## 1. Edge function

- [ ] 1.1 Add the `featured` action to the `youtube` function (secret key only, 502 when nothing was stored), document it in `supabase/CLAUDE.md` and add a line to `supabase/CHANGELOG.md`; verify the function tests pass
- [ ] 1.2 Deploy the function; verify a call without the key answers 403, and a call with it moves the featured battle's counted date and leaves its `updated_at` alone

## 2. Workflow

- [ ] 2.1 Add `.github/workflows/update-featured-battle-stats.yml` (`7,37 * * * *` and `workflow_dispatch`), add it to `report-workflow-failures.yml` and document it in the root `CLAUDE.md`; verify both files parse as YAML and the workflow's `curl` command succeeds when run by hand

## 3. Checks

- [ ] 3.1 Run `npm run test` and `npm run typecheck` from the root; both pass

## Workflow follow-up

- GitHub runs a schedule (and the "Run workflow" button) only from the default branch, so the recount starts once the workflow file is on `main`.
