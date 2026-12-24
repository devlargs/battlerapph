# Proposal

## Why

Approving feedback takes three steps today: View, then "Approve and Apply Changes" at the bottom of the review, then the confirmation. Most pending items are single lyric line corrections an admin can judge from the row's battle alone, so a queue of them is slow to clear.

## What Changes

- Every pending row of the admin feedback list gets an **Accept** button between Reject and View.
- Accept asks for confirmation, then does what approving in the review does for that kind of feedback: a lyric line correction is applied to the line, a field suggestion (battle verse, emcee, league, venue) replaces that field, an avatar suggestion becomes the emcee's picture, and a lineup or facts correction is only marked approved.
- The same refusals apply: a line that changed since the correction was sent is not applied, and a linked avatar that cannot be downloaded is not applied (the admin is pointed to View, where a saved copy can be uploaded).
- Rows that are not pending (approved, rejected, withdrawn) get no Accept button.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `feedback-and-contact`: admins can approve a pending item straight from the list.

## Impact

- `apps/admin`: `pages/Feedbacks/components/FeedbacksTable.tsx`, a new `pages/Feedbacks/lib/acceptFeedback.ts` (what approving does per kind, shared field helpers moved out of `FeedbackModal.tsx`), tests, `CHANGELOG.md`.
- No migration, no edge function change, no new dependency: it uses the existing `approve_line_correction` RPC and save functions.
