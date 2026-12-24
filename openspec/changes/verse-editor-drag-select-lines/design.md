# Design

## Context

Every line is its own textarea, so the browser cannot extend a text highlight from one line to the next. Rows stop the mouse press from reaching the list, so the existing drag only starts in the margins; it compares a screen rectangle with the rows in the DOM, which breaks once the virtualized list scrolls.

## Goals / Non-Goals

**Goals:** one drag that works from anywhere on a line and over any distance, without breaking word highlights, ticking or video following.

**Non-Goals:** a text selection spanning several fields.

## Decisions

- **Leaving the line turns a text highlight into a line selection.** The bulk bar, verse groups and delete already act on selected lines. The text highlight is cleared and stays hidden for the rest of the drag.
- **A drag is a range of line indexes, not a rectangle.** The line under the pointer comes from the virtualizer, so rows that scrolled out of the DOM stay selected.
- **The press is caught in the capture phase on the list**, before a row stops it. Fields, lists and buttons other than the lyrics and the checkbox never start a drag.
- **A press alone does nothing new**: a click still places the caret or ticks the line. Scrolling caused by code does not start a drag; only pointer movement or the wheel does.
- **Edge scrolling runs per animation frame**, faster the further the pointer is past the edge.
- **Video following waits from press to release.**

## Risks / Trade-offs

- A drag over words that slips onto the next line becomes a line selection → drag again within the line.
