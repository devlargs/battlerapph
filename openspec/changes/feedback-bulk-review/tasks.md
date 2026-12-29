# Tasks

## 1. Data layer

- [ ] 1.1 Add `setPendingFeedbackStatus(ids, status)` (one update limited to pending items, returns changed ids) and `showFeedbackStatuses(ids, status)` to `api/feedbacks.ts`; cover with `feedbacks.test.ts`
- [ ] 1.2 Add `lib/bulkReview.ts` with `planBulkAccept` and `runBulkAccept` / `runBulkReject` (grouping notes, line corrections per battle, records one by one; collecting refusals); unit tests in `lib/bulkReview.test.ts` pass

## 2. UI

- [ ] 2.1 Let `Column` take an optional `header` node in `components/Table/Table.tsx`; typecheck passes
- [ ] 2.2 Add the selection checkbox column, header checkbox and selection reset (page, filter, sort, limit) to `FeedbacksTable.tsx`
- [ ] 2.3 Add `BulkReviewBar` and `BulkReviewModal` (review list, confirm, apply, result reporting); tests in `FeedbacksTable.test.tsx` cover picking, cancelling and confirming
- [ ] 2.4 Document bulk review in `apps/admin/CLAUDE.md`

## 3. Verification

- [ ] 3.1 `npm run typecheck` and `npm run test` pass from the root

## Workflow follow-up

- Archive the change and commit to `staging`.
