# Design

## Context

The Feedback list (`pages/Feedbacks/components/FeedbacksTable.tsx`) reads `feedback_inbox`; a row's `items` are the feedback ids it stands for (several for grouped line corrections). Single-row Accept already runs `acceptFeedback` (`lib/acceptFeedback.ts`), which picks a path by `feedbackKind`. Reviews update rows in place through `changeListedFeedback` in `api/feedbacks.ts`. RLS lets admins update `feedbacks.status`; the `feedbacks_status_guard` trigger keeps withdrawn final.

## Goals / Non-Goals

**Goals:** fewer requests per reviewed page; one read-through before applying; partial success instead of all-or-nothing across unrelated items.

**Non-Goals:** selection across pages or "all matching the filter"; a new RPC; bulk actions on reviewed rows.

## Decisions

- **No migration.** Bulk reject and bulk "mark approved" are one `update feedbacks set status = … where id in (…) and status = 'pending'` each, returning the ids it changed; ids missing from the answer were no longer pending and are reported as skipped. A single RPC that also applied record changes (emcee fields, avatars copied from links) would move a lot of client logic into SQL for little gain; those kinds stay one request each through the existing `acceptFeedback`.
- **Line corrections grouped per battle.** Rows of the same battle (different senders) are merged into one `review_line_corrections` call, which is all-or-nothing for that battle, so a refusal there refuses all rows of that battle — acceptable and reported per row.
- **Plan then apply.** A pure `planBulkAccept(rows)` in `lib/bulkReview.ts` splits rows into `notes` (one status update), `lines` (map battle → rows) and `records` (one each). It is unit-tested without the network. The runner applies the groups in order, sequentially (no burst of parallel writes), and collects `{ applied, refused: [{ row, reason }] }`.
- **Venue check before the review.** Venue corrections need `fetchVenueCorrection` to say what will change; that runs for those rows only when the review opens, so the review text is exactly what will be applied.
- **In-place update for many rows.** `showFeedbackStatuses(ids, status)` wraps `changeListedFeedback` once instead of N times.
- **Table header cell.** `Column` gets an optional `header` node rendered in place of the title; `title` still names the column in the Columns panel ("Select").
- **UI (Hallmark, component scope inside Mantine).** Keep the console's Mantine dark theme and colours (red Reject, green Accept as on rows). The bar is a quiet strip above the table: count, Clear, Reject, Accept; buttons show loading and are disabled while applying. The review window is a scrollable list, one compact card per row, with the summary sentence the single Accept already uses. Results: silent success toast with the count; refusals listed in a modal so reasons are readable.

## Risks / Trade-offs

- [Accepting many record-changing rows is still one request each] → the review says so implicitly; notes and rejects (the common bulk case) collapse to one request.
- [A record change succeeds but marking approved fails] → same as single Accept today; the row stays pending and is reported.
