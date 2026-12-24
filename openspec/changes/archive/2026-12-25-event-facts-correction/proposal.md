## Why

An event page lists the event's name, league, date, venue, poster and card of battles. When one of these is wrong, the only way to report it is the contact form. Battle pages (lineup and facts), lyric lines and emcee profiles already take suggestions; event pages do not.

## What Changes

- A "Suggest a correction" button in the event page header opens a form: the fan picks which fact is wrong ("Event name", "League", "Date", "Venue", "Poster", "Battles on the card" or "Something else"), sees what is listed now for it, and describes the fix in free text (up to 1,000 characters).
- Anyone can open the form and write; sending needs a signed-in account (the send button opens sign-in and keeps the draft) and a passing reCAPTCHA check, like the battle facts correction.
- It is stored as feedback with the new page `event` and the field `facts`; the content starts with the fact's name (`Venue: …`). The `submit` service accepts event feedback only with that field.
- The admin shows an event correction as the event's current facts next to the suggestion. Approving only marks it approved: the fix is made in the event editor.
- "Your feedback" in settings labels it "Event · Facts" with the event's name and links to the event.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `event-pages`: the event page offers "Suggest a correction".
- `feedback-and-contact`: feedback can be about an event (field `facts` only); reviewing it never applies text to the event.

## Impact

- `supabase`: migration adding `event` to the `feedback_page` enum, and a second one teaching `web_my_feedback` the event target, with migration checks; `submit` accepts event feedback (redeploy the function).
- `packages/data`: the facts correction submit takes the page (`battle` or `event`); `FeedbackPage` gains `event`.
- `apps/web`: button and dialog on the event page (reusing the battle facts dialog), settings label and link, docs and changelog.
- `apps/admin`: `FeedbackPage` type; the feedback modal shows event corrections next to the event's facts without applying them.
