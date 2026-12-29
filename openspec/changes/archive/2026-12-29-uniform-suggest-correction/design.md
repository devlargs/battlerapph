## Context

`SuggestCorrectionButton` (an uppercase text action with a pen) already serves the section heads of battle and emcee pages. The headers of event, venue, tournament and emcee pages each carry their own markup. `SuggestFactsCorrectionDialog` is generic over `page`.

## Goals / Non-Goals

**Goals:** one control for every "Suggest a correction"; league corrections through the existing facts flow.

**Non-Goals:** restyling the dialogs; applying league corrections automatically.

## Decisions

- **The section-head style wins.** The quiet text action fits both a page header and a section head; a bordered button would compete with section headings and with the page's main content. Correcting a page is a secondary action.
- **Placement is the caller's, looks are the component's.** The component takes only `onClick`; pages wrap it for spacing. With no `className`, the styles cannot drift again.
- **Field `facts` on the existing `league` page.** `about` stays accepted, because old items hold it and it is applied as a difference. Only `submit`'s allow-list changes.
- **Admin**: `CorrectionReview` gains the kind `league`; `feedbackKind` returns `note` for league `facts`, so Accept in the list can never write the text into a league column.

## Risks / Trade-offs

- [The website sends `facts` before `submit` is redeployed and gets 400] → deploy the function before the website; the change is additive.
- [The emcee page has two controls with the same name] → each opens a form that says what it is about, as on the battle page.
