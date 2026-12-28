# Design

## Context

See proposal.md for the motivation. A finished range job is handed to the open
editor, which inserts the lines by time as one history entry. The editor already
has a path for removed lines that cleans up rhyme tags, references, selection
and open modals, but it leaves verse groups pointing at removed line ids.

## Goals / Non-Goals

**Goals:** one definition of "in the range" for the form's count and the edit.

**Non-Goals:** carrying speakers, rounds or tags over to the new lines; changing
how deleting lines by hand treats verse groups.

## Decisions

- **Replace when the result arrives, not when the job starts.** A failure or
  stop then costs nothing. Lines edited or added in the range meanwhile are
  replaced too, since the lines present at that moment decide.
- **Pure helpers** in `verse-lines.ts` and `verse-groups.ts` do the filtering;
  the editor passes the removed ids to its existing clean-up. Insertion by time
  stays as it is.
- **Start included, end excluded**, as the form already counts.
- **No confirmation step.** The form states the number before Generate, and
  Undo restores it all.

## Risks / Trade-offs

- [The default range replaces the last line] → it is transcribed again, and the
  form says that 1 line will be replaced.
- [Whisper misses a stretch that had good lines] → the message names stretches
  of a minute or more, and Undo restores the old lines.
