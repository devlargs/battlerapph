# Design

## Context

Measured locally on a production build (2026-12-25): `/battles/damsa-vs-towpher`
is 805 KB, of which 671 KB is the 394 `<li>` lines (16 KB of it actual text) and
135 KB everything else (87 KB of it scripts and hydration data). Per line:
~450 bytes of `<li>` classes, ~230 of timestamp classes, ~600 of button
classes and ~600 of inline SVG. Line ids are ~45 characters and appear twice
(id and href). The watch sidebar has three buttons per line (seek, annotate,
correct) with long class strings and inline `style` for opacity and size.

## Goals / Non-Goals

**Goals:** stay under 300 KB (394 lines) and 600 KB (818 lines) uncompressed
on the battle page; cut the watch page by more than half; keep every SEO
element and the click/anchor/keyboard behaviour.

**Non-Goals:** virtualising the transcript, changing the hydration payload,
changing the look of the lines.

## Decisions

- **Component classes.** `.lyric-line`, `.lyric-time`, `.lyric-text`,
  `.lyric-fix` (battle page) in `@layer components` of `styles.css`, and
  `.wline*` classes in `watch-sidebar.css` for the watch rows. State goes in
  data attributes (`data-active`, `data-past`, `data-d` = distance from the
  playing line clamped to 1–6) so CSS can do what the per-line inline styles
  did. The battle page's text-size choice and the watch font scale go on the
  list container once (a class or `--lyric-scale`), not on every line.
- **One action control, moved to the line in reach.** A single button (battle
  page) or a single pair (watch) is rendered with `createPortal` into the
  chosen line element. Rejected: a per-line button with a CSS-mask icon — it
  still costs ~150 bytes a line, which alone pushes the 394-line page to
  ~305 KB.
  - The target line is picked by a pure helper (`lib/line-action-target.ts`):
    keyboard-focused line (only when the focus is `:focus-visible` or on the
    action itself, so a mouse click on a timestamp does not pin it), else the
    hovered line, else the open annotation/correction line, else the
    selected / playing line.
  - Pointer and focus are tracked with delegated `pointerover`/`focusin`/
    `focusout`/`pointerleave` listeners on the list container, reading the
    nearest line element's anchor or `data-line-id`.
  - The portal appends the control as the last child of the line, so Tab from
    the timestamp link (or seek button) reaches it next. Nothing is rendered
    on the server; the control appears once the page is interactive.
- **No icon per line.** Only the moved control renders the lucide icon.

## Risks / Trade-offs

- [Shift+Tab skips the control when moving backwards] → Accepted; Tab order
  forward is intact and the timestamp link still seeks.
- [Portal children inside React-managed elements] → The line elements have a
  fixed set of children; the portal only appends at the end.
- [Touch devices lose the always-visible pen] → Tapping a line selects it and
  shows the control there; the spec now says so.

## Migration Plan

Front-end only; ships with the next web deploy. Roll back by reverting the
commit.
