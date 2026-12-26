# Design

## Context

`BattlesTable` and `VersesTable` each render `formatNumber(row.youtubeViews ?? 0)`. The full count is already in the row.

## Goals / Non-Goals

**Goals:** one shared way to render YouTube views, used by every admin table that shows them.

**Non-Goals:** changing the short form, likes, or how counts are refreshed.

## Decisions

- A shared `YoutubeViews` component wraps the short value in Mantine's `Tooltip`, which the console already uses, rather than a native `title`, which is slow to appear and never shows on touch.
- The count is formatted with a fixed `en-US` locale so separators are always commas, whatever the browser's language.
- The tooltip shows for every value, including ones under 1,000 that are not shortened, so hovering behaves the same on every row.

## Risks / Trade-offs

- The exact number is the stored count, so it is as old as the last refresh → same as the short value beside it.
