# Design

## Context

The Verses list already loads each battle's `youtubeId`, the same field generation transcribes from.

## Goals / Non-Goals

**Goals:** a battle without a video cannot be queued from the list, and the reason is visible.

**Non-Goals:** hiding the button, or filtering the list by video.

## Decisions

- Decide by `youtubeId`, not the list of video links, because it is what generation reads.
- Disable instead of hide, so the row keeps its shape and the superadmin sees what is missing.
- Use the native `title` for the reason, like the "Queued" state. A Mantine tooltip gets no mouse events from a disabled button without an extra wrapper.
- A battle already queued or running keeps its "Queued" / "Generating" button, which only opens the queue, so it can still be removed there.

## Risks / Trade-offs

- [The list can be stale] → the check at the start of a transcription stays.
