# Design

## Context

`useAcceptFeedback` and `useApproveLineCorrection` invalidate every feedback query. `useUpdateFeedbackStatus` uses `applySavedRecord`, which refetches a list filtered by status. `FeedbacksTable` swaps the table for a loader while fetching.

## Goals / Non-Goals

**Goals:** a review touches one row; no unreviewed item is skipped while paging forward.

**Non-Goals:** changing other admin lists, the confirmations, or deleting feedback; a visual redesign.

## Decisions

- **One cache helper in `api/feedbacks.ts`** patches the row's status in every cached feedback list, then marks all feedback queries stale without refetching (`refetchType: 'none'`). All three review mutations use it. `applySavedRecord` stays as is, because other lists should still drop rows that stop matching.
- **Patch after the server confirms, not before**: a refused approval must leave the row pending.
- **Keep the row rather than remove it**: rows do not move under the pointer, and the result of each review stays visible.
- **Paging forward**: reviewed rows have left the server's filtered list, so a plain page 2 would start too far in. The table counts the rows on the page that no longer match the status filter when the admin moves to a later page, and the query starts that many rows earlier (`reviewedBefore`). Going back, or to page 1, resets the count and shows the list as it is on the server.

## Risks / Trade-offs

- The total under the list is the one from the last fetch → it corrects itself on the next page.
- A review still saving while the admin changes page is not counted → that one item shows on going back.
