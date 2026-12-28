# Proposal

## Why

Emcees often run two words together so that they make other sounds. "iyong stilo" is said "i-yongs-ti-lo" (I-O-I-O) to rhyme with "pustiso" (O-I-O). The multi form refuses that split with "The line does not have these syllables in this order.", because "yongs" has a space in the line ("yong s").

## What Changes

- A syllable typed in the multi form can run from the end of one word into the next. "i-yongs-ti-lo" is accepted on "iyong stilo", with "yong s" coloured as one syllable.
- A syllable that is in the line unbroken is still placed there first, so splits that work today do not move.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `verse-editing`: syllables of a multi can cross from one word into the next

## Impact

- `apps/admin`: `resolveSyllableSpans` in `rhyme-tags.ts`, its tests, `CHANGELOG.md`
- The website and the mobile app colour by position, so they show these multis without a change
- No new dependency, environment variable or migration
