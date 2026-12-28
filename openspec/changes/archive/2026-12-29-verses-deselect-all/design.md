# Design

## Context

`BlocksSyncEditorWorkspace` shows the selected-lines bar while at least one line is selected. `clearSelection` already empties the selection, its Shift+click anchor and the active verse group; Escape calls it.

## Goals / Non-Goals

**Goals:** a visible way to clear the selection, with the same result as Escape.

**Non-Goals:** a "select all" button; any change to how the selection follows the video.

## Decisions

- The button calls `clearSelection`, so it cannot drift from Escape.
- It is a labelled Mantine `Button` in the bar's existing size, not an icon alone: an unlabelled cross next to Delete could be read as removing the lines.
- It comes first in the bar, away from Delete, and stays in view when a narrow editor scrolls the bar sideways.

## Risks / Trade-offs

- While the video plays, the line being said is ticked again after clearing. This is the existing following rule, and is the same with Escape.
