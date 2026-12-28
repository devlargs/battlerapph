## Context

Facts corrections are generic over `page` (`battle`, `event`, `tournament`, `location`): `submitFactsCorrection`, `use-facts-correction-form` and `SuggestFactsCorrectionDialog` on the web, `CorrectionReview` in the admin. Emcee feedback exists with fields the admin writes straight into the emcee's row.

## Goals / Non-Goals

**Goals:** report any mistake in a battle history from the profile, with enough detail for an admin to find the battle.

**Non-Goals:** applying a correction automatically; a button on every row; the mobile app.

## Decisions

- **Page `emcee`, field `facts`.** No enum change. A new field name would need a migration for the same behaviour. It is stored on the emcee and not on a battle, because a missing battle has no page.
- **The admin must treat it as a note.** `feedbackKind` sends every emcee field except `image` to `saveEmcee`; `facts` has to be excluded in both the list's Accept and the modal, or approving would try to write a `facts` column.
- **Choices.** `battleHistoryChoices(battles, emceeId)`: "A missing battle" first ("N battles listed"), then every battle, newest first whatever the page's filters, labelled `vs <opponents> · <event> · <date>` (the battle's name when its sides are not known). "Listed now" gives opponents, result, format, league, event and date. The label is the option's value, so repeated labels are numbered.
- **Wording.** The dialog takes optional `wording` (choice label, text label, placeholder), because "Which fact?" and "What should it be?" do not fit a missing battle. Other pages keep theirs.
- **Placement and look.** The section-head text button already used on the battle page, moved to `components/ui/SuggestCorrectionButton.tsx` and shared. No new tokens or styles. It is hidden while the history is loading or failed to load.
- **Admin.** `CorrectionReview` kind `battleHistory` loads the emcee and `web_emcee_battles`, and lists one battle per line in a panel that scrolls.

## Risks / Trade-offs

- An emcee with many battles gives a long native select; it is ordered newest first and supports type-ahead.
- The function must be redeployed for the field to be accepted; until then sending answers "could not be sent".
