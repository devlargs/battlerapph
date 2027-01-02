# Design

## Context

`ReviewMultisModal` shows one row per draft. `colorDrafts` already gives each draft its colours and partners. A whole battle has over 500 drafts, and drawing them all takes about 75 ms.

## Goals / Non-Goals

- Goal: fewer rows to read, and seeing a rhyme without searching for its line.
- Non-goal: other matching rules, or approving a part of the review and keeping the rest.

## Decisions

- **"Merge the rhyming words in line" means one row per line.** Putting rhyming lines in one group was the other reading; possible multis rhyme with several lines, so a line would be repeated again.
- **Each multi keeps its own checkbox in the By line view.** Otherwise one wrong multi would cost the whole line. A line with a single multi keeps the simple row.
- **Same list component for both views.** Only the grouping differs, so ticking, editing and highlighting cannot drift apart. The view is kept in local storage.
- **Left-out multis stay visible in the merged text** with a thin underline. Where a ticked one covers the same letters, the ticked one is shown.
- **The rhyme text is a button**, so keyboard and touch get the highlight too. Pressing it scrolls to the rhyming line.
- **Rows are memoised**, so pointing at a rhyme redraws only the rows involved.
- **A rhyming multi can be out of sight**: scrolled away, already saved, or outside the selected lines. Only then its line is shown in a tooltip, so the tooltip never covers what is highlighted for no reason.

## Risks / Trade-offs

- By line becomes the first view admins see → the other one is one click away and remembered.
