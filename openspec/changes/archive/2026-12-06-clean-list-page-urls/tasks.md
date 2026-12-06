# Tasks

## 1. Search params

- [x] 1.1 Add `apps/web/src/lib/list-search-params.ts` with validators and default objects for battles, emcees and events
- [x] 1.2 Add `apps/web/src/lib/list-search-params.test.ts` covering defaults, page parsing and sort fallbacks
- [x] 1.3 Use the validators and `stripSearchParams(DEFAULTS)` on the three list routes

## 2. Verification

- [x] 2.1 Extend `apps/web/scripts/smoke-routes.mjs`: bare addresses answer 200 with no redirect; spelled-out defaults redirect to the bare address
- [x] 2.2 Build, run the smoke script and `curl -I` the three bare addresses
- [x] 2.3 Check in the browser that sort/page/search navigation produces clean URLs
- [x] 2.4 Add a CHANGELOG line; run typecheck, test, lint and build
