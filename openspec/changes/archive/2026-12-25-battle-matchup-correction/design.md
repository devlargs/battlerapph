## Context

`submit` (kind `feedback`) validates `field` against `FIELDS_BY_PAGE`; a page with a list must name a field, a page without one must not. `battle` has no list, and the admin treats battle feedback as a whole new transcript (diff against `battles.verse`, approve writes `verse`). `feedbacks.field` is the `feedback_field` enum. The emcee suggestion form (`SuggestEmceeEditDialog`, `use-emcee-edit-form`, `emcee-edit.ts`) is the pattern to follow.

## Decisions

- **New field `matchup`, not a new page.** Keeps the item tied to the battle id, so "Your feedback" already resolves the battle as its target and the admin can load it. Needs `alter type feedback_field add value 'matchup'` in its own migration.
- **Optional field for battles.** `submit` gets `OPTIONAL_FIELDS_BY_PAGE = { battle: ['matchup'] }`: battle feedback may omit the field (legacy transcript feedback) or name `matchup`; anything else is 400.
- **Free text, 1,000 characters.** A lineup has too many shapes (missing emcee, wrong emcee, wrong side, wrong format) for a structured form, and the admin fixes it in the battle editor anyway. 1,000 matches the line correction limit; the service limit stays 10000.
- **"Now" block shows the lineup.** Sides joined by " & " and separated by " vs " for two sides; otherwise a comma list. The suggestion box starts empty (unlike emcee edits, there is no single value to prefill).
- **Admin never applies matchup text.** A separate branch in `FeedbackModal` shows lineup and suggestion as plain text with "Approve" that only sets the status, and a link to the battle's verses page for fixing.
- **Placement.** A small outline action on the right of the section head, the same voice as the emcee page's "Suggest an edit", with a `PenLine` icon. On mobile the section head stacks, so the action sits under the heading.

## Risks / Trade-offs

- Free text can be vague; the admin rejects what cannot be acted on.
- Adding an enum value cannot be used in the same transaction; it gets its own migration and is applied before the function is redeployed.
