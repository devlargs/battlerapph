# Tasks

## 1. Screens

- [ ] 1.1 Add `components/RouteStatus` (shared layout, `NotFound` with `standalone` option, `RouteError` for `errorElement`) and verify with a vitest that NotFound names the path and RouteError shows the 404 screen for a 404 response and the crash screen with the message otherwise

## 2. Routing

- [ ] 2.1 Wire `/admin/*` (inside Layout), top-level `*` (standalone) and `errorElement: <RouteError />` on both top-level routes in `Router.tsx`; verify with `npm run typecheck -w battlerapph-admin` and `npm run vitest -w battlerapph-admin`
- [ ] 2.2 Add the user-facing line to `apps/admin/CHANGELOG.md` under `[Unreleased]`, and verify `npm run test` and `npm run typecheck` pass at the root

## Workflow follow-up

- Archive the change once verified.
