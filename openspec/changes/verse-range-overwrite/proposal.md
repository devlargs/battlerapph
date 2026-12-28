# Proposal

## Why

Generate verse range adds its lines among the ones already there. Redoing a
part of a battle therefore leaves every bar twice, and the superadmin has to
find and delete the old lines by hand.

## What Changes

- Generated lines replace every line whose time is in the chosen range, hidden
  lines included. Lines outside the range stay as they are.
- What was attached to a replaced line (rhyme tags, references) goes with it.
  A verse group shrinks to its remaining lines, or goes when none remain.
- The form says how many lines will be replaced instead of asking to check for
  repeats, and the message afterwards says how many were replaced.
- Unchanged: nothing is replaced until the new lines are ready, a failed or
  stopped range changes nothing, Undo restores everything in one step, and
  nothing is stored until Save.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-generation`: a range overwrites the lines in it instead of adding to them.

## Impact

- `apps/admin`: the range form, the verse editor, the line and verse group
  helpers, tests, README, `CLAUDE.md` and changelog.
- Local development only. No migration, dependency or environment variable.
