# Design

## Context

`useLineCorrections` already sends in the background but exposes a `sending` status that three rows draw as a spinner. The dialogs (`useFactsCorrectionForm`, `useMatchupCorrectionForm`, `useEmceeEditForm`) wait for the answer with the form locked, and lose their draft when closed.

## Decisions

- **Drop the `sending` status** instead of relabelling it. The line goes straight to `pending`; the ref that stops a double send stays. An accepted send only updates the query cache.
- **One shared hook, `useBackgroundSend`**, for the three dialogs. It gets the reCAPTCHA token, sends, and on failure hands the draft back to the form.
- **Where a failed draft goes.** If the form still shows the confirmation, or is open and empty, it returns to the draft with the reason inline. If the form is closed, or the visitor is already writing another suggestion, a toast gives the reason and the draft is kept in memory per form, filled in the next time that form opens. What they are typing is never overwritten.
- **Checks made in the browser stay before the confirmation** (empty, too long, unchanged, not a link, signed out).

## Risks / Trade-offs

- Closing the tab within the moment a send takes can lose it although it looked sent → accepted; lyric corrections already carried this risk.
- "Your feedback" opened right after sending may not list the item yet → it appears on the next load.
