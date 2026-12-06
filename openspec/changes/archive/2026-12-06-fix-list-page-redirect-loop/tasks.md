# Tasks

## 1. Cache rules

- [x] 1.1 Move the Nitro route rules into `apps/web/src/lib/route-rules.ts` with `cache: { allowQuery: true }` on the cached battles, emcees, events and locations rules; import them in `vite.config.ts`; verify with a Vitest test that every `swr` rule for those prefixes passes the full query
- [x] 1.2 Add a `fix:` line to `apps/web/CHANGELOG.md` under `[Unreleased]`

## 2. Regression check

- [x] 2.1 Add `apps/web/scripts/smoke-routes.mjs` and an `npm run smoke` script; verify it fails on the old rules and passes on the new build
- [x] 2.2 Run the smoke check in `.github/workflows/ci-staging.yml` after the build step

## 3. Verification

- [x] 3.1 `npm run typecheck`, `npm run test`, `npm run lint` and `npm run build` pass from the root; curl the built server for `/battles`, `/emcees`, `/events` and `?page=2` and see one redirect at most, then 200

## Workflow follow-up

- Archive the change and commit to `staging` with `fixes #1`.
