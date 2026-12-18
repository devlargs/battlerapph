# Tasks

## 1. Draw marker for promos

- [x] 1.1 In `apps/web/src/components/EmceeDetail.tsx`, show a "D" (Draw) marker in a white block for promo battles with no recorded winner instead of the thumbnail; W/L and non-promo rows unchanged. Verify with `npx turbo run typecheck --filter=webapp`.
- [x] 1.2 Run the web app's `npm run typecheck` and `npm test` and confirm both pass (the root runs also hit an unrelated, pre-existing `packages/data` line-progress test failure).

## Workflow follow-up

- Archive the change with `/openspec-archive` and commit to `staging`.
