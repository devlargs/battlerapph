# Proposal

## Why

When a rhyme phrase is split in the verse editor, every syllable starts out red. Syllables in one phrase are usually different rhyme slots, so the admin has to recolour all but the first one every time.

## What Changes

- Syllables of a newly split phrase start with the palette colours in order: the first syllable gets the first colour, the second gets the second, and so on. After the last colour the order starts again.
- Each syllable's colour can still be changed before saving.

Out of scope: recolouring tags that are already saved, and changing the palette or the look of the picker.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: default colours of a newly split rhyme phrase.

## Impact

- `apps/admin`: `src/pages/Verses/lib/rhyme-tags.ts`. No database, website or dependency change.
