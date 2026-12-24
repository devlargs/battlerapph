# Tasks

## 1. Hook

- [ ] 1.1 `use-my-feedback.ts`: replace `loadMore` / `hasMore` / `isLoadingMore` with `page`, `totalPages`, `setPage`; fetch `offset = (page - 1) * MY_FEEDBACK_PAGE_SIZE`; filter change resets to page 1; an empty page past the end steps back to the last page; withdraw under a filter refetches the current page. Verified by the component tests in 2.2.

## 2. Section

- [ ] 2.1 `MyFeedbackSection.tsx`: drop "Load more", render `Pagination` (buttons via `renderLink`, unit item/items) under the list, keep the current page visible while the next loads, scroll the section into view and focus its heading on page change. Verified by `npx vitest run src/components/MyFeedbackSection.test.tsx` in `apps/web`.
- [ ] 2.2 Tests: Next fetches offset 20 and shows page 2 of 3; no bar at 20 or fewer; changing the filter goes back to page 1.
- [ ] 2.3 `apps/web/CHANGELOG.md` `[Unreleased]` line; `npm run test` and `npm run typecheck` pass at the root.

## Workflow follow-up

- Archive the change and commit to `staging`.
