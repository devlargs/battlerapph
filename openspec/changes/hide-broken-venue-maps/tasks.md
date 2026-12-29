# Tasks

## 1. Shared check

- [ ] 1.1 In `packages/utils/src/maps.ts`, make `isMapEmbedUrl` reject a malformed or cut-off `pb`, keep `mapEmbedPlace` prefix-based, and make `isGoogleMapsLink` exclude every embed-prefixed address; cover full, cut-off (17 of 18) and garbage `pb` in `maps.test.ts` (verify: `npx turbo run test --filter=@battlerapph/utils`)

## 2. Web

- [ ] 2.1 Fix test fixtures in `apps/web` that used malformed embed addresses, and add a `venue-map.test.ts` case: cut-off address gives no `embedUrl` but keeps the place link (verify: `npx turbo run test --filter=webapp`)

## 3. Admin

- [ ] 3.1 `extractGoogleEmbedUrl` keeps an apostrophe inside a quoted `src`; `validateMapEmbedUrl` says an incomplete embed address must be pasted again; update tests (verify: `npx turbo run test --filter=battlerapph-admin`)

## 4. Checks

- [ ] 4.1 `npm run test` and `npm run typecheck` pass at the root; every stored embed address Google serves (HTTP 200) passes `isMapEmbedUrl` and the three 400 ones fail

## Workflow follow-up

- Archive the change once applied.
