# Design

## Context

`judgedResult` in `apps/web/src/lib/seo/page-snippets.ts` already counts votes for the search description ("won 3-2"). `OutcomeBanner` shows "Winner" or "Lost" and already handles Hide results, also before the page is interactive.

## Goals / Non-Goals

**Goals:** one glance tells who won and by how many judges.

**Non-Goals:** scores on battle cards, lists, watch mode, the admin console or the mobile app.

## Decisions

- **In the winner's banner**, not in "The decision" heading: it is higher on the page and ties the score to the winner, so "6-1" needs no explanation of whose votes come first. The banner's Hide results handling covers it.
- **Labelled "Judges"**, because the card also shows a win and loss record.
- **One shared count** in `lib/battle-outcomes.ts`, used by the banner and `judgedResult`, so the page and the search description cannot disagree. The first number is the judges who voted for a winner, the second every other judge, also with more than two sides.

## Risks / Trade-offs

- Votes without a recorded winner show no score, because there is no banner. The votes stay listed in the Judges tab.
