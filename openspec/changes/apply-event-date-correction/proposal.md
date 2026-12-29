# Proposal

## Why

A fan can report a wrong event date, but approving the correction only marks it approved. The admin then has to find the event and type the date again, although the correction already holds it ("Date: June 26, 2022").

## What Changes

- The view of an event date correction gets **Apply and approve**: it sets the event's date to the suggested one and approves the feedback. **Approve only** keeps today's behaviour.
- It is offered only when the text gives one clear date. Anything else (a range, no year, "06/07/2022") keeps the single **Approve**.
- **Accept** in the feedback list does the same for these corrections, and its confirmation names the new date.
- This replaces the rule that approving an event correction never changes the event, for dates only. Corrections of the name, league, venue, poster and battles are still fixed by hand.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `feedback-and-contact`: event date corrections can be applied when approved

## Impact

- `apps/admin`: `CorrectionReview`, `acceptFeedback`, the date parsing shared with Add multiple events, their tests, `CHANGELOG.md`
- No migration, new dependency or environment variable: admins may already update events
