# Proposal

## Why

The syllables of a multi-syllable rhyme belong next to each other. When an admin
types a phrase such as "ng-mun-ti-dyan", the editor takes the first "ng" of the
line, so in "Pag sinabing Bataan, anong panama ng munti dyan?" the website
colours the end of "sinabing" instead of the "ng" right before "munti".

## What Changes

- Splitting a rhyme phrase picks the place in the line where its syllables are
  closest together, instead of the first match of each syllable.
- The one saved tag placed this way ("ba-by-pics" in Crazymix/Bassilyo vs
  Loonie/Abra, line 182) is moved to "baby pics".

Out of scope: how the website and the mobile app draw a tag, and letting admins
place a syllable by hand.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: a split rhyme phrase is placed where its syllables are closest.

## Impact

- `apps/admin`: `resolveSyllableSpans`, its tests and the changelog.
- One stored battle's rhyme tags. No migration, dependency or environment variable.
