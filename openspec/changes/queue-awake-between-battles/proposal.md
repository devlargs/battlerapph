# Proposal

## Why

The dev server keeps a Mac awake while it transcribes a battle, but lets go
the moment that battle ends. The next one starts a few seconds later (4 to 6
as a rule, up to 39 in the power log). With the display already off, macOS can
go to sleep in that gap (it took 6 seconds once), and the rest of the queue
then stands still until someone wakes the computer.

## What Changes

- The Mac stays awake for 2 minutes after each battle, so the next one starts
  before it can sleep.
- Unchanged: the display may turn off, lock or show a screensaver, because
  transcription goes on behind it; the 65 minutes after a YouTube block; closing
  the lid still puts the computer to sleep.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-generation`: the computer also stays awake between two battles of the queue.

## Impact

- `apps/admin`: `dev/generate-verse-plugin.mjs`, its test, `CLAUDE.md` and changelog.
- Local development only. No migration, dependency or environment variable.
