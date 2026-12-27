# Highlight multis by their sound

## Why

Tagging a multi means opening a window per line, typing its syllables and then
picking a colour for each one. The admin has to remember which colour every
sound got lines ago, so a multi that rhymes with an earlier one easily ends up
with other colours. What the admin does know is how the multi sounds:
nong-pa-na-ma-ng-mun-ti-dyan is O-A-A-A-A-O-I-A, and so is
tong-la-la-ban-ng-gul-pi-han.

## What Changes

- The verse editor gets a **Highlight multis** switch. While it is on,
  highlighting text in a line opens a small form with the text already split
  into syllables and the vowel sound of each one filled in. The admin corrects
  what is off and saves.
- Colours are generated. A multi is compared, from its last syllable
  backwards, with the multis already in the battle; the syllables that rhyme
  take the same colours, and a multi that rhymes with nothing gets colours its
  neighbours do not use.
- The form says which line it rhymes with and on how many syllables, and shows
  the colours before saving. A colour can still be changed by hand.
- The rhyme window of a line uses the same form.
- The sound of each syllable is saved with the rhyme tag. Tags from before
  this change have none, so their sound is read from their spelling; their
  colours stay as they are.

Out of scope: finding multis automatically, recolouring saved tags, and the
website, which only shows the colours.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: multis are tagged by highlighting and by sound; the default
  colours follow the rhyme instead of the syllable's position alone.

## Impact

- `apps/admin`: rhyme helpers, the line text field, the rhyme window, the
  editor toolbar, verse normalisation, tests, docs and changelog.
- `battles.rhyme_tags` syllables get an optional `sound`. The column is free
  JSON, so there is no migration, and the website ignores the field.
- No dependency or environment variable.
