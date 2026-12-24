# Design

## Context

See proposal.md for motivation. The page is a two-column grid whose first column holds everything but the lyrics, so one column puts the lyrics last.

## Goals / Non-Goals

**Goals:** at 412×823 the first lyric line is within 2.5 screens, and one tap from the first screen; the decision and facts stay reachable.

**Non-Goals:** a new look, connecting votes or reviews to accounts, the watch page, the mobile app.

## Decisions

- **Three blocks in the page: video and emcees, lyrics, everything else.** On wide screens the lyrics take the second column across both rows. Rows are `auto 1fr`, so a long transcript stretches only the second row and leaves no gap under the emcees. No CSS `order`.
- **Fold by lines (40), not rounds.** Most transcripts have no usable rounds. Up to 60 lines are never folded, so the button always reveals a worthwhile amount.
- **Folding is CSS, over the full HTML.** It applies only on narrow screens with scripting on, so visitors without scripts, wide screens and print get every line. The verse that crosses the limit is split into two lists, which adds no per-line markup.
- **`:has(:target)` opens the fold for a line link**, so the browser's own jump works before scripts run. The page then keeps it open. A browser without `:has` shows every line.
- **Focus moves to the first revealed line** when the button is pressed, because the button disappears.

## Risks / Trade-offs

- [Find in page misses folded lines on phones] → The button says how many lines there are; one tap shows them all.
- [Going back to a page that was expanded starts folded] → Accepted; the state is not stored.
