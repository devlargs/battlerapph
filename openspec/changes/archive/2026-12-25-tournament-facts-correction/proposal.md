## Why

A tournament page lists the tournament's name, league, format, bracket size, year commenced, dates, status, champion, picture and bracket. When one of these is wrong, the only way to report it is the contact form. Battle and event pages already take a "Suggest a correction"; tournament pages do not.

## What Changes

- A "Suggest a correction" button in the tournament page header opens the same facts correction form: the fan picks which fact is wrong ("Tournament name", "League", "Format", "Bracket size", "Commenced", "Dates", "Status", "Champion", "Picture", "Bracket" or "Something else"), sees what is listed now for it, and describes the fix in free text (up to 1,000 characters).
- While results are hidden, the champion is listed as "Hidden" and the bracket as "Results hidden", so the form never spoils them.
- Anyone can open the form and write; sending needs a signed-in account and a passing reCAPTCHA check, like the event correction.
- It is stored as feedback with the new page `tournament` and the field `facts`; the content starts with the fact's name (`Champion: …`). The `submit` service accepts tournament feedback only with that field.
- The admin shows a tournament correction as the tournament's current facts next to the suggestion. Approving only marks it approved: the fix is made in the tournament editor.
- "Your feedback" in settings labels it "Tournament · Facts" with the tournament's name and links to the tournament.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tournament-pages`: the tournament page offers "Suggest a correction".
- `feedback-and-contact`: feedback can be about a tournament (field `facts` only); reviewing it never applies text to the tournament.

## Impact

- `supabase`: migration adding `tournament` to the `feedback_page` enum, and a second one teaching `web_my_feedback` the tournament target, with a migration check; `submit` accepts tournament feedback (redeploy the function).
- `packages/data`: `FactsCorrectionPage` and `FeedbackPage` gain `tournament`.
- `apps/web`: button and dialog on the tournament page, `lib/tournament-facts.ts`, settings label and link, docs and changelog.
- `apps/admin`: `FeedbackPage` type and slug table; `useTournamentQuery`; the feedback modal shows tournament corrections next to the tournament's facts without applying them.
