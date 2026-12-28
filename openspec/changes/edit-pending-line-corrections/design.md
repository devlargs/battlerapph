# Design

## Decisions

- **Update in place, through `update_line_correction(p_id, p_suggested)`**, security definer like `withdraw_feedback`: only the author's own pending `verse` row, with the same rules as sending (not empty, at most 1,000 characters, different from the line, line unchanged). It adds no row, so it needs no captcha and does not count towards the hourly limit. Withdrawing and sending again would fill the history with withdrawn items.
- **`approve_line_correction` takes the reviewed text** as an optional second argument and raises `line_correction_changed` when the stored one differs. Optional, so the admin console already deployed keeps working.
- **One queue per line.** Sending, updating and withdrawing the same line run one after the other, so a fan can edit a correction that is still on its way. Only the latest action may change what the line shows or raise a message.
- **Ids are looked up when needed.** `submit` returns no id, so a correction sent in this visit is stored in the cache without one, and the pending list is read again before its first update or withdrawal.
- **No confirmation on Withdraw**: it is a second step behind the pencil, and the fan can send again.

## Risks / Trade-offs

- A failed update shows the older text again → the typed text is kept and is in the field when the line is edited again.
