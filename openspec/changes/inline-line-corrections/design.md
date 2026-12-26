# Design

## Context

See proposal.md for the reasons. The battle page and watch mode each had a dialog over one shared form hook. Per-line controls are not repeated on every line: one floating slot places them on the line in reach (`LineActionPortal`).

## Goals / Non-Goals

**Goals:** one editor for both pages; the line stays where it is while edited; no added weight per line.

**Non-Goals:** changing how corrections are sent, limited or reviewed.

## Decisions

- **One `LineCorrectionEditor`, one `LineCorrectionNote`.** Both pages render them in place of, and under, the line text. Alternative: `contenteditable` on the line. Rejected: it accepts pasted markup and fights React and the rhyme highlighting.
- **A textarea that inherits the line's font and grows with CSS grid.** No measuring script and no jump. It never goes under 16px, or iOS zooms the page.
- **Caret at the end, nothing selected.** Most fixes change one word; selecting everything would wipe the line on the first key.
- **Focus in the editor does not count as line focus for the floating actions.** Otherwise the pencil could not appear on the next line under the pointer.
- **Unsent text lives in the corrections hook, by line.** The editor unmounts when another line opens or the view changes. Cancel discards it.
- **While edited in synced view a line keeps one size and following the video is paused.** Otherwise the text would resize and scroll away mid-word.
- **On "already sent" the waiting corrections are read again.** The stored text is the one waiting, not what was just typed.

## Risks / Trade-offs

- A user who wants to change a waiting correction must withdraw it in Settings first → same as before, but no longer discovered only after typing.
