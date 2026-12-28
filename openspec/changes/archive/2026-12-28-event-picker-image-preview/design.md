# Design

## Context

`EventSelect` is a Mantine `Select` holding up to 1000 events and mounts every option when it opens. `ImageCardHover` exists, but it mounts a `HoverCard` per picture.

## Goals / Non-Goals

**Goals:** check an event's poster without leaving the form, with no slowdown in the list.

**Non-Goals:** changing the other pickers or the Emcees table.

## Decisions

- A new `ImageThumbPreview` mounts its popover only while hovered or focused, so a long list costs one small `<img>` per row instead of one positioned popover per row.
- Thumbnails use the event's `card_image` (480 px), falling back to `image`, and load lazily. The preview uses the full `image`, so the text on a poster is readable.
- The preview ignores the pointer (`pointer-events: none`), so it never covers a click target or keeps itself open.
- It opens below the picture, or above it, so the event's name stays readable. It uses a side only when neither has room.
- In the field the picture is focusable. In the list it is not, because options are reached through the input.

## Risks / Trade-offs

- A full-size poster can take a moment on a slow connection; the small copy, already loaded, is shown behind it until then.
