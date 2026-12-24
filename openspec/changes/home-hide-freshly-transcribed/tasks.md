# Tasks

## 1. Web home page

- [ ] 1.1 Remove the "Freshly transcribed" band and any helpers/imports only it used from `apps/web/src/components/Home.tsx` (verify: no "Freshly transcribed" text left in Home.tsx)
- [ ] 1.2 Drop the recent-battles query from `apps/web/src/hooks/use-home-battles.ts` and the SSR prefetch in `apps/web/src/routes/_app/index.tsx` (verify: `npx turbo run typecheck --filter=webapp` passes)
- [ ] 1.3 Add a user-facing line under `## [Unreleased]` in `apps/web/CHANGELOG.md`

## 2. Verification

- [ ] 2.1 `npm run typecheck` and `npm run test` pass at the root
