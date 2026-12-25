# Design

## Context

`battles.status` is `EMPTY`, `IN_PROGRESS` or `PUBLISHED`. Saving verses sets `IN_PROGRESS`; an admin publishes from the Verses list. On 2026-12-25 the archive has 11 `IN_PROGRESS` and 1,367 `PUBLISHED` battles, so the status already separates drafts from checked lyrics. `web_battle_detail` does not return it.

## Decisions

- **Return `isDraft`, not the status.** The site needs one yes/no answer, and the admin's workflow names stay out of the public contract. The field is optional in the type, so a cached answer without it shows no badge.
- **One button for badge and icon.** The word "Draft" and the icon share one press target, extended to 44 px. The button sits beside the heading, not inside it, so the heading's name stays the battle's lyrics.
- **Own small component, no popover library.** On small screens the note is anchored to the heading row and uses its full width; on wider ones it has a fixed width and lines up with the badge's end of the title row. It cannot run off the screen and needs no positioning code, which keeps the page's script small.
- **The note is always in the HTML**, hidden until opened, and describes the button for screen readers.
- **Colours** are the existing `warn` and `warn-soft` tokens, as on "Pending review".

## Risks / Trade-offs

- Editing published verses sets them back to "In Progress", so the badge returns until they are published again. This follows the admin's existing workflow.
- Battle pages are cached for up to an hour, so the badge can outlive publishing by that long.
