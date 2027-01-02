# Proposal

## Why

In the verse editor, lines that are already in Judging look almost the same as
any other line: the round column says "Judging" in plain text. Selecting them
still offers **Move to judging**, as if nothing had happened, so an admin cannot
tell whether the lines were moved.

## What Changes

- Every line in Judging carries a green gavel mark, and a collapsed speaker's
  row in Judging says **Moved to judging**.
- When every selected line is already in Judging, the selected-lines bar says
  **Moved to judging** instead of offering the move. This also happens right
  after **Set round** puts the selection in Judging.
- Moving lines again could split or merge judges. That stays possible under a
  name that says so, **Group as one judge**, offered only when it would change
  a speaker.

Out of scope: the Judging window, how lines are stored, and whether a judge's
comment was saved.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: when Move to judging is offered, and how lines in Judging
  are marked.

## Impact

- `apps/admin/src/pages/Verses`: the editor workspace, line row, collapsed row
  and `lib/judging-lines.ts`, with their tests.
- Docs: `apps/admin/CLAUDE.md`, `apps/admin/CHANGELOG.md`.
- No migration, API change, new dependency or website change.
