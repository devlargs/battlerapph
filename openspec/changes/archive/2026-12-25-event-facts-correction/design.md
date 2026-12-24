## Context

`battle-facts-correction` added the battle field `facts`: `submitFactsCorrection` in `packages/data`, `use-facts-correction-form` + `SuggestFactsCorrectionDialog` on the web, and `BattleCorrectionReview` (kinds `matchup`, `facts`) in the admin. Feedback pages are the enum `feedback_page` (`emcee`, `battle`, `verse`, `league`, `location`); `web_my_feedback` resolves each item's target by page.

## Decisions

- **New page `event`, existing field `facts`.** One more `feedback_page` value in its own migration (a new enum value cannot be used in the transaction that adds it); a second migration replaces `web_my_feedback` with an `event` target branch (name, slug). `submit` lists `event: ['facts']` as a required field.
- **One facts dialog for both pages.** `submitFactsCorrection` takes `page` (`battle` | `event`) and `pageId`; the form hook and dialog take the same, and the reCAPTCHA action is `battle_facts` or `event_facts`. The dialog stays in `components/battle/` to avoid churn.
- **Choices.** `eventFactChoices(event, battleCount)` in `lib/event-facts.ts` builds "Event name", "League", "Date", "Venue", "Poster" ("Shown" / "No poster"), "Battles on the card" (the count) with their listed values, or "Not recorded" when empty. "Something else" is added by the dialog.
- **Placement and look.** An outline "Suggest a correction" button with the PenLine icon under the header facts, matching the emcee page's "Suggest an edit".
- **Admin.** `BattleCorrectionReview` becomes `CorrectionReview` with a third kind `event`: it loads the event (new `useEventQuery`) and lists name, league, date, venue and poster; "Approve" only sets the status.

## Risks / Trade-offs

- Free text can be vague; the admin rejects what cannot be acted on.
- The enum value must be applied before the function is redeployed.
