# Tasks

## 1. Shared helpers

- [x] 1.1 Write failing tests in `packages/utils/src/__tests__/time.test.ts`: `formatIsoDate('2024-03-09T16:00:00Z')` is `2024-03-10`, `formatShortDate('2024-03-09T16:00:00Z')` is `Mar 10, 2024`, and the helpers give identical output when run under `TZ=UTC`, `TZ=Asia/Manila` and `TZ=America/Los_Angeles`; confirm they fail with `npm run test -w @battlerapph/utils`
- [x] 1.2 Fix `formatShortDate`, `formatIsoDate` and `formatMonthYearLabel` in `packages/utils/src/time.ts` to use `Asia/Manila` (month label via UTC); tests pass

## 2. Website

- [x] 2.1 Take the year in `apps/web/src/lib/seo/battle-seo.ts` and `apps/web/src/routes/_app/events/$eventId.tsx` from the Philippine calendar date
- [x] 2.2 Add a `fix:` line under `## [Unreleased]` in `apps/web/CHANGELOG.md`
- [x] 2.3 Give the event JSON-LD `startDate` as the Philippine calendar day (`apps/web/src/lib/seo/entity-json-ld.ts`), with a test for a `T16:00:00Z` event

## 3. Verify

- [x] 3.1 Run `npm run typecheck`, `npm run test`, `npm run lint` and `npm run build` from the root; all pass
- [x] 3.2 Run the web app with `TZ=UTC` and check an event page and the events list show the Philippine date with no hydration warning

## Workflow follow-up

- Archive the change and commit to `staging` with a title ending `fixes #22`.
