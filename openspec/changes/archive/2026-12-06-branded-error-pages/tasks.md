# Tasks

## 1. Pages

- [x] 1.1 Add `NotFoundPage`, `ErrorPage` and `RouteError` in `apps/web/src/components/RouteFallback.tsx`, with a jsdom test proving the error page never renders the error text, retry calls back, and both pages link home (`npx vitest run src/components/RouteFallback.test.tsx`)
- [x] 1.2 Let `AppShell` render `children` in place of `Outlet`; verify typecheck

## 2. Wiring

- [x] 2.1 Set `defaultErrorComponent` / `defaultNotFoundComponent` in `router.tsx` and frame-wrapped ones on the root route; verify `/battles/does-not-exist` and `/no-such-page` answer 404 with the branded page inside the frame (curl against a dev server)
- [x] 2.2 Verify with Supabase unreachable (`VITE_SUPABASE_URL=http://127.0.0.1:9`) a battle page answers 500 with the branded error inside the frame and no raw message, and check it in a browser
- [x] 2.3 Add a CHANGELOG line under `[Unreleased]` in `apps/web/CHANGELOG.md`; run `npm run typecheck`, `npm run test`, `npm run lint`, `npm run build` from the root

## Workflow follow-up

- Archive the change once verified.
