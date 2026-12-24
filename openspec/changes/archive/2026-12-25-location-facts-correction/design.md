## Context

The facts correction is generic over `page` (`battle` | `event` | `tournament`): `submitFactsCorrection` in `packages/data`, `use-facts-correction-form` + `SuggestFactsCorrectionDialog` on the web (reCAPTCHA action `${page}_facts`), and `CorrectionReview` (kinds `matchup`, `facts`, `event`, `tournament`) in the admin. Location feedback already exists with required fields `phone`, `address`, `email`, which the admin applies as a difference. `web_my_feedback` already returns a `location` target.

## Decisions

- **Existing page `location`, existing field `facts`.** No enum or function change. `submit` lists `location: ['phone', 'address', 'email', 'facts']`. A migration check stores a location `facts` item and reads its target back.
- **Same dialog.** `FactsCorrectionPage` becomes `battle | event | tournament | location`; the reCAPTCHA action is `location_facts`.
- **Choices.** `locationFactChoices(location, eventCount)` in `lib/location-facts.ts` lists what the page shows: name, region, province, address, picture ("Shown" / "No picture"), map ("Shown" / "No map") and events held here ("N events", "No events logged yet", "Loading…" while loading). Empty values read "Not recorded".
- **Placement and look.** The same outline "Suggest a correction" button with the PenLine icon as the event and tournament pages, under the address in the header. No new tokens or styles.
- **Admin.** In `FeedbackModal`, location feedback with field `facts` routes to `CorrectionReview` kind `location` (loads the venue with `useLocationQuery`, lists name, region, province, address, email, phone, picture and map via `locationFactsSummary`); "Approve" only sets the status. Other location fields keep the difference view.

## Risks / Trade-offs

- "Events held here" can only be fixed by editing events; the admin copy says to fix it in the location form or its events.
- The function must be redeployed for the new field to be accepted.
