# Proposal

## Why

In the verse editor, the play button of a line only starts the video from that
line. Clicking it again starts over, so stopping to type a line means going to
the floating video player each time.

## What Changes

- The button of the line being said shows a pause icon and pauses the video.
- Clicked again on the paused line, it resumes from where the video stopped.
- Every other line's button still plays from that line's time.

Out of scope: a keyboard shortcut for play and pause; a play button on collapsed
rows.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: a line's play button also pauses and resumes the video.

## Impact

- `apps/admin`: the YouTube player hook and context, the editor workspace and
  its line row, tests and changelog.
- No migration, dependency or environment variable.
