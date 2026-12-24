# Design

## Context

Approval logic lives in four places inside the review modal (`FeedbackModal.tsx` for field suggestions, `LineCorrectionReview`, `CorrectionReview`, `AvatarReview`). Each uses hooks tied to the open item. The list needs the same outcome for any row without opening it.

## Decisions

- **One function, `acceptFeedback(feedback)`**, in `pages/Feedbacks/lib/acceptFeedback.ts`, decides the kind from `page` and `field` and calls the existing API functions (`approve_line_correction` through a new plain `approveLineCorrection` export, `updateBattleFlags`, `saveEmcee`/`saveLeague`/`saveLocation`, `applySuggestedPicture`, then the status update). The table wraps it in one mutation that refreshes the feedback list and the touched record's cache. The review components keep their own buttons; they are not rewritten.
- **Field helpers move, not copy**: `feedbackFieldToKey`, `feedbackFieldToLabel` and `toFieldInput` move from `FeedbackModal.tsx` into the same lib file and the modal imports them.
- **Always confirm.** The confirmation names what will change ("The line will read the suggested text…", "replaces the emcee's Bio…", "Nothing on the battle changes…"), because the admin has not seen the difference. For a line correction it shows the original and the suggested line, which are in the feedback content already (no extra query).
- **Pending only.** The button is rendered only for `status === 'pending'`. The review still decides for other statuses as before.
- **Server refusals are the guard.** A stale line is refused by `approve_line_correction`; the error is shown with `handleApiError`. A blocked avatar download fails in `applySuggestedPicture` before the status changes; the message adds "Open View to upload a saved copy."
- **Look:** Mantine `compact-xs` green button labelled "Accept", in the existing row order Reject (red) · Accept (green) · View (blue). While a row is being accepted its Accept button shows the loading state and the row's Reject is disabled. No new styles or tokens.

## Risks

- Accepting a long field suggestion without reading the difference is possible. The confirmation says exactly what is replaced, and View stays one click away.
