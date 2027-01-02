# Design

## Context

Drafts live in `useDraftMultis`; approving turns the ticked ones into rhyme tags and saves. Each listed draft knows the multis it rhymes with (`partners`).

## Goals / Non-Goals

- Goal: approve multi by multi, without losing the place in the list.
- Non-goal: discarding one multi for good; unticking it does that when the rest is approved.

## Decisions

- **A multi is approved with its direct partners**, ticked or not, because half a rhyme is no multi. What only rhymes with a partner stays. Its text then names the saved multi.
- **It is saved by the automatic save**, one second after the last approval. Approving ten in a row makes one request instead of ten, without a message for each. The save status is shown in the review, since the page's own is behind it.
- **The list is searched again after each approval**, as after any save, so the rest shows what it rhymes with now. Ticks and corrections are kept.
- **One undo step per approval.**
- **Approve is disabled while that multi's form is open**, because the changes in the form are not applied yet.
- **The review closes when nothing is left.**

## Risks / Trade-offs

- A later search could drop a draft whose partner was approved → checked on sample lyrics before finishing.
