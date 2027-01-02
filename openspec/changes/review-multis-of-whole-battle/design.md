# Design

## Context

`useDraftMultis` keeps each line's signature (text, speaker, round) as it was when it was loaded or reviewed, and drafts only pairs with a line that differs from it.

## Goals / Non-Goals

**Goals:** one review of the whole battle at the end of a transcription, however many visits it took.

**Non-Goals:** remembering left-out drafts between visits. That needs a place in the database; until then they are offered again when the editor is opened again.

## Decisions

- **Loaded lines are not reviewed lines.** The hook keeps two sets of signatures: as loaded, which only decides whether Save opens the review, and as reviewed, which starts empty and keeps decided lines away.
- **Save opens the review only for drafts on changed lines.** Otherwise fixing a typo in an old battle would always open it. Once open it shows everything, because that is what an admin who finished a transcription wants.
- **A review has a scope.** Find multis with selected lines shows and decides only those lines' drafts. All other reviews have the whole battle.
- **Drafts are looked for when the editor opens** and when the multi sounds have loaded, not only after a save. The largest battle takes about 30 ms.

## Risks / Trade-offs

- [Battles that were reviewed before show their left-out drafts again in the next visit] → only as a number on the button; the review does not open by itself.
- [Hundreds of rows in one review] → measured in a real browser; the list must stay quick to tick.
