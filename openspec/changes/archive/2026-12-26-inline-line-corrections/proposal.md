# Proposal

## Why

A listener who corrects a lyric line only sees "Pending review" afterwards, not the words they sent. The correction form is a dialog that covers the lyrics, which makes fixing several lines slow.

## What Changes

- A line with the user's own correction shows the corrected text they sent under the current line, next to "Pending review", in the battle page transcript and in watch mode (synced and plain). The same text shows while it is being sent and when it was not sent.
- The pencil turns the line itself into an editable field, in place, instead of opening a dialog. Enter sends, Escape cancels.
- Text typed but not sent is kept when the visitor moves to another line.
- Watch mode stops following the video while a line is being edited.
- A line that already has a correction waiting no longer offers the pencil, because a second one is always refused.

Out of scope: editing or withdrawing a waiting correction from the lyrics (Settings keeps Withdraw), showing other users' corrections, the annotation dialogs, the mobile app.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `lyric-corrections`: correcting happens in the line, and the user's own correction is readable on the line.
- `battle-watch-mode`: line actions no longer refer to a correction form.

## Impact

- `packages/data`: a waiting correction also carries its suggested text (already in the row that is read).
- `apps/web`: transcript panel, watch sidebar, correction hooks, styles, tests, `CLAUDE.md`, `CHANGELOG.md`. Both correction dialogs are removed.
- No migration, dependency or environment variable.
