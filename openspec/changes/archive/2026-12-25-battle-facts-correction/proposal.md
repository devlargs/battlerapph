## Why

The battle page's "Battle facts" panel is where a fan notices a wrong date, league, event, venue, winner or video. Today the only way to report it is the contact form. The lineup ("Tale of the tape"), lyric lines and emcee profiles already take suggestions; the facts panel does not.

## What Changes

- A "Suggest a correction" action in the head of the "Battle facts" section opens a form: the fan picks which fact is wrong (any fact in the Match, Result and Video groups except the automatic YouTube counts, or "Something else"), sees what is listed now for it, and describes the fix in free text (up to 1,000 characters).
- While the battle's results are hidden, the form shows the winner as "Hidden" instead of the name.
- Anyone can open the form and write; sending needs a signed-in account (the send button opens sign-in and keeps the draft) and a passing reCAPTCHA check, like the lineup correction.
- It is stored as battle feedback with the new field `facts`; the content starts with the fact's name (`Date: …`). The `submit` service accepts that field for battles.
- The admin shows a facts correction as the battle's current facts next to the suggestion. Approving only marks it approved: the fix is made in the battle or event editor, never applied from free text.
- "Your feedback" in settings labels it "Battle · Facts".

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-detail`: the Battle facts panel offers "Suggest a correction".
- `feedback-and-contact`: battle feedback may name the field `facts`; reviewing it never applies text to the battle.

## Impact

- `supabase`: migration adding `facts` to the `feedback_field` enum, with a migration check; `submit` accepts it for battles (redeploy the function).
- `packages/data`: facts correction validation, message and submit, with tests.
- `apps/web`: button and dialog in Battle facts, a form hook, settings label, docs and changelog.
- `apps/admin`: `FeedbackField` type; the feedback modal shows facts corrections without applying them.
