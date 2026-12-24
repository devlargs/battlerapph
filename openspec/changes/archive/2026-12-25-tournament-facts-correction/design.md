## Context

`event-facts-correction` made the facts correction generic over `page` (`battle` | `event`): `submitFactsCorrection` in `packages/data`, `use-facts-correction-form` + `SuggestFactsCorrectionDialog` on the web (reCAPTCHA action `${page}_facts`), and `CorrectionReview` (kinds `matchup`, `facts`, `event`) in the admin. `web_my_feedback` resolves each item's target by page.

## Decisions

- **New page `tournament`, existing field `facts`.** One more `feedback_page` value in its own migration (a new enum value cannot be used in the transaction that adds it); a second migration replaces `web_my_feedback` with a `tournament` target branch (name, slug). `submit` lists `tournament: ['facts']`.
- **Same dialog.** `FactsCorrectionPage` becomes `battle | event | tournament`; the reCAPTCHA action is `tournament_facts`.
- **Choices.** `tournamentFactChoices(tournament, { resultsHidden })` in `lib/tournament-facts.ts` lists what the page shows: name, league, format (`battleTypeLabel`), bracket size (`16 entrants`), commenced, dates (`formatTournamentDates`), status, champion (aliases joined by " & ", "—" until decided, "Hidden" while results are hidden), picture ("Shown" / "No picture") and bracket ("N of M matches decided", or "Results hidden"). Empty values read "Not recorded".
- **Placement and look.** The same outline "Suggest a correction" button with the PenLine icon as the event page, under the header facts.
- **Admin.** `CorrectionReview` gains kind `tournament`: it loads the tournament (new `useTournamentQuery`, a single-row fetch with its league) and lists name, league, format, bracket size, commenced, status and picture via `tournamentFactsSummary`; "Approve" only sets the status.

## Risks / Trade-offs

- Dates and champion are derived from bound battles; a fix there may mean editing a battle or event. The admin copy says to fix it in the tournament editor or its battles.
- The enum value must be applied before the function is redeployed.
