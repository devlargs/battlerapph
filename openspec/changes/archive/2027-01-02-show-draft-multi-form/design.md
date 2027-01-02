# Design

## Context

`MultiForm` focuses its first field with `preventScroll`, because a scroll would move the lines in the editor. In the review the list itself scrolls, so the form stays below the fold.

## Goals / Non-Goals

**Goals:** the form is visible as soon as it opens. **Non-Goals:** changing the form or what it can do.

## Decisions

- The review scrolls its own list when the form opens, to the nearest position that shows it. `MultiForm` keeps `preventScroll` for its other uses.
- The wrapper of the form is scrolled, so its buttons are in view too. When the list is shorter than the form, the form's top is shown.

## Risks / Trade-offs

- [The row moves under the pointer] → only as far as the form needs.
