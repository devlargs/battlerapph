# Proposal

## Why

A user's page counts what they sent and what was approved, but not what was rejected. A visitor cannot tell whether the difference was turned down or is still waiting.

## What Changes

- The top of a user's page shows a third number, "Rejected", after "Sent" and "Approved".

Out of scope: a count of pending items; any change to who may see the counts.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `user-pages`: "Public user page" also shows the number rejected.

## Impact

- `supabase`: one migration; `web_user_feedback` also returns `rejectedCount`.
- `packages/data`: the `UserFeedback` type.
- `apps/web`: the header of the user page.
- `tools`: the user pages migration check.
