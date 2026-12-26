# Speaker colour line in the verse editor

## Why

In the verse editor the only mark of where one speaker stops and the next starts
is a small gray arrow. In a list of several hundred lines it is easy to miss, so
an admin has to read the speaker names to find the divisions.

## What Changes

- Every line gets a coloured line at its left edge, one colour per speaker. It
  runs unbroken through a speaker's consecutive lines and breaks where the
  speaker changes.
- The arrow that collapses a speaker's lines stays as it is.

Out of scope: choosing the colours, and speaker colours on the website.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: the editor marks each speaker's lines with a colour.

## Impact

- `apps/admin`: the verse editor's list, a speaker colour helper, tests and
  changelog.
- No migration, dependency or environment variable; nothing is saved.
