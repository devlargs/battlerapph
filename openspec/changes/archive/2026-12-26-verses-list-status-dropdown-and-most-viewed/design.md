# Design

## Context

The battle list query already sorts by update time and views and accepts several statuses. Refreshing a battle's YouTube counts keeps its update time, so that order reflects real edits. The shared panel only knows switches.

## Goals / Non-Goals

**Goals:** let any list page put a multi-select dropdown in the panel, next to switches.

**Non-Goals:** changing the pages that only use switches.

## Decisions

- A panel entry is either a switch or a dropdown, in one ordered list. A separate slot for custom content would let pages drift from the shared look and break the count.
- "Most Viewed" is derived from the list's sort (views, descending), like "Most battles" on the Emcees page. Sorting by the header and the switch then always agree; a separate flag could contradict the header arrow.
- A dropdown counts as one filter however many options are picked, because its chips already show what is picked.
- The dropdown's options render inside the panel instead of at the page root. Otherwise picking one counts as a click outside and closes the panel.

## Risks / Trade-offs

- [Saving or publishing a battle moves it to the top of the list] → intended by "recently updated"; the list is fetched again as for any sorted field.
