# Proposal

## Why

After sending feedback, a visitor watches a loading indicator until the server and the reCAPTCHA check answer. Almost every send succeeds, so the wait only makes the site feel slow. Showing the result at once and sending in the background feels instant.

## What Changes

- A lyric correction shows its text with "Pending review" as soon as it is submitted. The loading indicator on the line is removed.
- The suggestion forms (emcee edit, lineup correction, and the facts corrections on battle, event, tournament, venue and emcee pages) show their "sent for review" confirmation at once instead of "Sending…".
- When a background send fails, the visitor is told why and gets their text back: on the line as "Not sent", or in the form.
- This reverses the current rule that "Pending review" SHALL NOT show before the send has succeeded.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `lyric-corrections`: "Pending review" shows on submit; no loading indicator
- `feedback-and-contact`: suggestion forms confirm at once, and a failed send gives the text back

## Impact

- `apps/web`: line correction hook and rows, the three suggestion dialogs and their hooks, styles, tests, `CLAUDE.md`, `CHANGELOG.md`
- Out of scope: the contact form (a signed-out visitor's only proof that a message arrived), withdrawing feedback, reviews and annotations, the admin console
- No new dependency, environment variable or migration
