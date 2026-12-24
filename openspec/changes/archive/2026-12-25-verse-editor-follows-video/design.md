# Design

## Context

`useYoutubePlayer` only offers `seekTo`. The highlight and tick are the workspace's `selectedLineIds`, which also drive the floating bulk bar and are part of undo snapshots. Rows are virtualized. Line ids are renumbered when lines are added or removed.

## Goals / Non-Goals

**Goals:** the existing indicators follow the video without ever changing the wrong line or losing a selection the admin made.

**Non-Goals:** a second "now playing" style, a follow switch, stamping times from the video.

## Decisions

- **Move the real selection, not a look-alike marker.** The bulk bar then works on the line being said, which is the point of the request. A separate marker would leave the ticking by hand.
- **The player reports its time to subscribers every 250 ms while playing**, not through React state, so the editor re-renders only when the line changes.
- **The playing line is the one with the latest time not after the video**, the last one on a tie. Lines out of order or left at 0:00 do not stop the search, as they would with the website's `getActiveLineIndex`.
- **The selection is the video's while it is empty or exactly the line the video ticked last.** Anything else is the admin's and is left alone until cleared. Starting playback with at most one line ticked hands it back to the video.
- **Following waits while the bulk bar is hovered, has an open list or holds keyboard focus on a button**, and during a drag or an open verse group form. It catches up on the next report.
- **Scrolling is separate from the tick.** It stops while a line field or the search has focus (the focused row must not leave the virtual list) and when the last line was scrolled out of view; starting playback brings it back. Moves shorter than one screen are smooth unless reduced motion is set.
- **After a seek, times far from the target are ignored for up to 3 seconds**, because the player can still report the old position.

## Risks / Trade-offs

- An unticked line gets ticked again when the next line starts → accepted; ticking two lines or pausing keeps a selection.
