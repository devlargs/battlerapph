# Design

## Context

The battle list query already returns the stored views and can sort by them on the server; the Battles page uses both. The Verses page keeps its sort in a store that starts empty, and an empty sort means newest first, or by name while searching.

## Goals / Non-Goals

**Goals:** most viewed first across all pages, with the header arrow showing it.

**Non-Goals:** changing the shared ordering fallback, which every other list relies on.

## Decisions

- Start the Verses store with an explicit sort (views, descending) instead of changing the shared fallback. The header arrow, search and live row updates then work as for any chosen sort. A fallback inside the query would leave the header without an arrow.
- Keep the default in one constant used by the store, "Clear Filters" and the check for active filters, so they cannot drift apart.
- Show the column like the Battles page: same title and number format, right after the battle's name.

## Risks / Trade-offs

- [New battles with few views no longer appear at the top] → search, the Empty switch and sorting by update time still find them.
- [Column widths saved for the old set of columns no longer apply] → the table returns to automatic widths once.
