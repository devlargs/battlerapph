# Design

## Context

Each speaker's run already collapses on its own (`lib/speaker-runs.ts`), stored
as first line id → last line id, and the list is virtualized by row.

## Decisions

- **One button, two states.** It says "Collapse all" while any run in the open tab
  is expanded, and "Expand all" when none is. With some collapsed it finishes the
  collapsing, which is the slower job by hand.
- **The open tab only**, like search, selecting and the arrows. The other tab's
  collapsed runs are kept.
- **The place in the list is kept.** The line at the top before the click, or the
  collapsed row that has it, is at the top after it.
- **First in the list row**, right above the arrows it stands for.
- **Groups are divided by a left border that the container clips at the start of a
  row**, so a group that wraps never leaves a stray divider.
- **The console's Mantine theme as it is**: no new colours, fonts or tokens. The
  first row's controls are as tall as the search field.

## Risks

- A gear says less than the word "Manage"; its tooltip and accessible name say
  which list it manages.
