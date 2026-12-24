## Why

The battle page's "Tale of the tape" (and the "Emcees" list for battles without two sides) is where a fan notices a wrong lineup: an emcee missing, the wrong emcee, or emcees on the wrong side. Today the only way to report it is the contact form. Lyric lines and emcee profiles already take suggestions; the lineup does not.

## What Changes

- A "Suggest a correction" action in the head of the battle page's emcee section opens a form that shows the current lineup and asks what is wrong, in free text (up to 1,000 characters).
- Anyone can open the form and write; sending needs a signed-in account (the send button opens sign-in and keeps the draft) and a passing reCAPTCHA v3 check, like lyric corrections and emcee suggestions.
- It is stored as battle feedback with the new field `matchup`. The `submit` service accepts that field for battles (field-less battle feedback keeps working).
- The admin shows a matchup correction as the battle's current lineup next to the suggestion, as plain text. Approving only marks it approved: the lineup is fixed in the battle editor, never overwritten from free text (today's battle approve replaces the transcript, which must not happen here).
- "Your feedback" in settings labels it "Battle · Matchup" and links to the battle.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-detail`: the emcee section offers "Suggest a correction".
- `feedback-and-contact`: battle feedback may name the field `matchup`; reviewing it never applies text to the battle.

## Impact

- `supabase`: migration adding `matchup` to the `feedback_field` enum, with a migration check; `submit` accepts it for battles (redeploy the function).
- `packages/data`: `MATCHUP_CORRECTION_MAX`, `validateMatchupCorrection`, `submitMatchupCorrection`, `matchupCorrectionMessage`, with tests.
- `apps/web`: button and dialog on the battle page, a form hook, settings label, docs and changelog.
- `apps/admin`: `FeedbackField` type, feedback modal branch for matchup corrections.
