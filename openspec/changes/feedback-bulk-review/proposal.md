# Proposal

## Why

Reviewing a page of feedback one row at a time costs a confirmation and at least one request per row. When a page is full of items the admin has already decided on (a run of avatar suggestions, a batch of spam), they want to pick them, read them once, and apply the lot, with fewer requests.

## What Changes

- The admin Feedback list gets a checkbox on every pending row and a header checkbox that picks every pending row on the page.
- With rows picked, a bar above the list says how many and offers **Accept** and **Reject** (and Clear).
- Either button opens one review window listing every picked row: what it is about, what was suggested and what accepting (or rejecting) it does. Nothing is sent until the admin confirms there.
- Bulk reject sends one request for every picked row. Bulk accept groups the work: every "mark approved only" item in one request, line corrections in one request per battle, and one request per item only where a record changes (field, avatar, event date or venue).
- Items are applied independently: a refused item stays pending and picked, the others go through, and the admin is told which were refused and why. Reviewed rows update in place like single reviews do.
- The selection holds only rows on the current page; changing page, filter, sort or page size clears it.

## Capabilities

### New Capabilities

### Modified Capabilities
- `feedback-and-contact`: adds bulk accept and reject of pending feedback in the admin list, with a one-time review before anything is applied.

## Impact

- `apps/admin/src/pages/Feedbacks` (table, new bulk bar and review window, `lib/acceptFeedback.ts` grouping), `apps/admin/src/api/feedbacks.ts` (status update for many rows, in-place update of many rows), `apps/admin/src/components/Table/Table.tsx` (optional custom header cell).
- No migration, no new dependency, no website change.
