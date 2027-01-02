# Design

## Context

`save_battle_verses` replaces a battle's whole transcript and refuses a save
whose revision is not the current one. Until now saves were rare clicks.

## Decisions

- **Save everything, not only the line.** Groups, rhyme tags and references
  point at lines by number, so a line stored without the editor's other edits
  could break them. Automatic and manual saves share one function.
- **Only row edits start the timer.** That is the request; a bulk delete stays
  a deliberate step. Mantine's `useDebouncedCallback` (1 second) does the
  waiting and runs at once when the editor closes.
- **One save at a time.** Saves are chained and each reads the newest state and
  revision when it starts, so two saves never use the same revision. A queued
  automatic save with nothing new is skipped.
- **Typing during a save is kept.** What was sent becomes the saved baseline.
  If the editor moved on, the kept copy stays with the new revision.
- **Reopening waits for a running save.** Otherwise the page could load the
  version from before it, and its next save would be refused.
- **Quiet status.** Results show next to the line count. An empty new line is
  normal while typing, so it only says what is missing. A pop-up appears only
  when a save fails after the editor was closed.
- **Ids at creation.** The save gave a new line its permanent id from the line
  number stored before, which is wrong once lines are inserted above it. The
  page now gives one to every line that enters the editor without one.

## Risks / Trade-offs

- Half-finished wording can appear on a published battle for a moment. This
  comes with automatic saving.
- Each save sends the whole transcript; the one second wait limits how often.
- Closing the browser within that second still loses the last words.
