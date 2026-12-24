# Proposal

## Why

Fixing several lyric lines in a row is slow: after "Submit correction" the form stays open with a "Sending…" button until the server answers, so the visitor waits on every line before they can move to the next one.

## What Changes

- "Submit correction" closes the form at once and sends the correction in the background. The visitor can open the next line straight away.
- While a line's correction is being sent, the line shows a loading indicator in the place of its pencil ("Suggest correction") control, whether or not the pointer is on that line.
- "Pending review" appears on the line only after the send has succeeded.
- The "Sent for review" message is dropped: the "Pending review" label is the confirmation. **BREAKING** for the current "Sending a correction" requirement.
- A failed send no longer keeps the form open (it is already closed). Instead the reason is shown as a message, the line is marked "Not sent", and opening the form for that line again brings back the draft with the reason. **BREAKING** for the current "Failed sends keep the draft", "Captcha failure keeps the draft" and "No captcha key, no send" requirements, which say the form stays open.
- A correction the visitor already sent for the same line ("already pending") marks the line "Pending review" and shows the reason as a message.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `lyric-corrections`: sending moves to the background with a per-line loading indicator; failures are reported outside the form and the draft is kept for the line.

## Impact

- `apps/web`: `use-line-corrections.ts`, `use-line-correction-form.ts`, the two correction forms (battle page and watch mode), the line rows of both transcripts, `styles.css`, `CHANGELOG.md`.
- No database, edge function or data-package change. No new dependency.
