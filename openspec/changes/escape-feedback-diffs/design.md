## Context

`getTextDifferences` splits both texts into words and wraps differing words in `<mark>`; `FeedbackModal` renders the result with `dangerouslySetInnerHTML`. Only `LineCorrectionReview` escaped its inputs first (`escapeHtml` in `utils/lineCorrection.ts`). When either text is empty the function returned both inputs untouched.

## Decisions

- Escape inside `getTextDifferences`, per word, before wrapping. Every caller is then safe by default, and a future caller cannot forget. Alternative considered: escape at each call site; rejected because that is how the gap appeared.
- `escapeHtml` moves into `getTextDifferences.ts` and `lineCorrection.ts` re-exports nothing; `LineCorrectionReview` passes raw text.
- Stored emcee, league and venue text is plain text, so showing any markup literally in the review is correct.

## Risks / Trade-offs

- Existing feedback that holds markup now shows the tags as text in the review instead of rendering them. That is the intended outcome.
