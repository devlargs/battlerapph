## Context

The lineup correction (`battle-matchup-correction`) added the optional battle field `matchup`: `submit` has `OPTIONAL_FIELDS_BY_PAGE = { battle: ['matchup'] }`, the web has `SuggestMatchupCorrectionDialog` + `use-matchup-correction-form`, `packages/data` has `matchup-correction.ts`, and the admin has `MatchupCorrectionReview`. The Battle facts panel is built by `apps/web/src/lib/battle-facts.ts` as sections of labelled rows.

## Decisions

- **New field `facts`.** Same shape as `matchup`: one more enum value (own migration), one more optional battle field in `submit`.
- **Pick a fact, then free text.** The picker lists the rows of the Match, Result and Video sections as shown on the page, minus "YouTube views", "YouTube likes" and "Counted" (refreshed automatically), plus "Something else". The Transcript section is left out: lyric lines have their own correction flow. Picking a fact shows "Listed now" with its value; "Something else" shows no value. The first fact is preselected.
- **Content carries the fact.** Stored content is `<Fact>: <text>` so the admin and "Your feedback" read it without a new column. The 1,000-character limit applies to the fan's text; the service limit stays 10,000.
- **Hidden results stay hidden.** When the page hides results, the Winner row's listed value is "Hidden".
- **Admin.** `MatchupCorrectionReview` is generalised to a battle correction review with a `kind`: for `facts` the left panel lists format, promo, league, event, date, emcees, winners and video links from the admin battle; "Approve" only sets the status.
- **Placement and look.** The same `SuggestCorrectionButton` (PenLine icon, section-action voice) in the Battle facts section head; the dialog reuses the lineup dialog's sheet, buttons and field styles, with a native `<select>` styled like the field input.

## Risks / Trade-offs

- Free text can be vague; the admin rejects what cannot be acted on.
- The enum value must be applied before the function is redeployed.
