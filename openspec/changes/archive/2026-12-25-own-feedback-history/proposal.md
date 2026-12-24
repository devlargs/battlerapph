# Proposal

## Why

Signed-in fans can now send lyric line corrections (and, soon, emcee edits), but once sent they disappear: nobody can tell whether a fix went through, was turned down, or is still waiting, and a mistaken correction cannot be taken back.

## What Changes

- The account settings page gets a "Your feedback" section for signed-in users: every feedback item they sent, newest first, with what it was about (a lyric line of a battle, or a detail of an emcee, league or venue), what they suggested, when, and its status: Pending, Approved, Rejected or Withdrawn. They can filter by status and load more.
- A pending item can be withdrawn. Withdrawing is final and marks it Withdrawn. It is not deleted, so it still counts towards the hourly feedback limits and the admin keeps the record.
- New feedback status `withdrawn`. The database refuses to move a withdrawn item to any other status, and only lets a pending item become withdrawn.
- New public read `web_my_feedback(p_status, p_limit, p_offset)`: the caller's own feedback only, paged, with the target's name and link slug. New `withdraw_feedback(p_id)`: the owner withdraws their own pending item.
- Admin console: Withdrawn is a status filter option and badge. Withdrawn items show no Reject or Approve button.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `feedback-and-contact`: adds own-feedback history, withdrawing, and the withdrawn status in review.
- `user-accounts`: the account settings page shows the signed-in user's feedback.

## Impact

- `supabase/`: two migrations (enum value; functions and status guard), checks in `tools/src/migration-checks/own-feedback.mjs`, `CLAUDE.md`, `CHANGELOG.md`.
- `packages/data`: `fetchMyFeedback`, `withdrawFeedback`, query options and types, tests.
- `apps/web`: settings page section, hook, `CHANGELOG.md`, `CLAUDE.md`.
- `apps/admin`: status type, filter options, badge, hidden actions, `CHANGELOG.md`.
