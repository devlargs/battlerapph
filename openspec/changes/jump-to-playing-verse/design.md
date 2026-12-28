# Design

## Context

`WatchLyricsSidebar` already knows the current line and has a `jump` state that centres a line in both views, falling forward to the next line shown when a filter hides it. It does not know whether the current line is visible.

## Decisions

- **Visibility through `IntersectionObserver`** on the current line's row, rooted at the lyrics scroller. It covers both views and needs no scroll maths on each position update.
- **Short delay before showing.** Synced view scrolls smoothly to the next line, so a line can be out of view for a moment. The button appears only after 300 ms out of view, and hides at once.
- **One button, two targets.** With a line being said it only scrolls (`setJump`). Before the first line there is nothing to scroll back to, so it seeks (`handleJumpToLine`). The time on the button tells them apart, and the icon points up, down, or forward for the intro.
- **Keyboard focus moves to the line** when the button had focus, since the button disappears once pressed.
- **Existing look.** Sidebar `Button`, theme tokens, square corners, no new colour. At least 44 px high on phones.

## Risks

- The button covers a little of the last visible line. It is only shown while the visitor is away from the current line, and the lyrics can still be scrolled under it.
