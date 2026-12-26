# Rhyme preview in the verse editor

## Why

A line's multi-syllable rhymes are only visible in its rhyme window. In the
editor's list a tagged line just has a blue icon, shown on hover, so an admin
has to open the window of every line to check that the right syllables have the
right colours, and cannot compare the colours of neighbouring lines at all.

## What Changes

- The verse editor marks every tagged syllable in the line's own text, in the
  syllable's rhyme colour.
- The marks follow the rhyme tags as they are added, removed or undone, before
  saving. The text can still be typed in and selected as before.

Out of scope: editing rhymes from the marks, and the website, which already
colours them.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: the editor's list shows each line's rhymes on its text.

## Impact

- `apps/admin`: the line text field, the line row, a rhyme helper, tests and
  changelog.
- No migration, dependency or environment variable; nothing new is saved.
