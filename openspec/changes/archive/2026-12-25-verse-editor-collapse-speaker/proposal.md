# Proposal

## Why

A turn in a battle, or the host's introduction, is often dozens of lines by one speaker. In the verse editor every one of them takes a full row, so reaching the next speaker means scrolling past lines that are already done.

## What Changes

- Two or more lines in a row by the same speaker can be collapsed into one row, and expanded again, with an arrow on the first of them.
- The collapsed row shows the line numbers, time range, speaker, round, number of lines and the start of the first line.
- Selecting a collapsed row selects all of its lines, so Set speaker, Set round, verse groups and delete apply to the whole run.
- Search, verse groups and anything else that goes to a hidden line expands it first.

Out of scope: a collapse-all button, collapsing by round, and collapsing on the public website.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: consecutive lines by one speaker can be collapsed in the editor.

## Impact

- `apps/admin`: the editor workspace, the line row, a new collapsed row and the unsaved-edits cache. No database, website or dependency change.
