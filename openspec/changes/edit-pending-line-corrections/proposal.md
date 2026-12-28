# Proposal

## Why

Once a lyric correction shows "Pending review", the fan cannot fix a typo in it or take it back from the lyrics. Withdrawing exists only in account settings, and changing one means withdrawing it and sending a new one.

## What Changes

- The pencil also shows on a line whose correction is waiting for review. It opens the same in-place editor with the text that was sent, "Update correction" and "Withdraw".
- Both show their result on the line at once and are saved in the background, like sending. If one fails, the line goes back to the correction still waiting and the fan is told why.
- An admin cannot approve a text they have not seen: approving is refused when the fan changed the correction after the admin loaded it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `lyric-corrections`: the control is offered on pending lines, which can be updated or withdrawn in place
- `feedback-and-contact`: updating a pending line correction, and approving only the text that was reviewed

## Impact

- `supabase`: one migration (`update_line_correction`, and an optional second argument on `approve_line_correction`), checks
- `packages/data`: pending corrections carry their id; new `updateLineCorrection`
- `apps/web`: line correction hook, form, editor and the pencil in both lyric views
- `apps/admin`: approving sends the reviewed text
- Out of scope: updating other kinds of feedback, and updating from account settings (withdrawing there stays)
- No new dependency or environment variable
