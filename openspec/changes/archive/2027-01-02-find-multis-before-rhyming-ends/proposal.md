# Proposal

## Why

Lines that rhyme at the end often rhyme before it too, and the finder misses those because they are short and can stop inside a word:

| Line | Sounds |
| --- | --- |
| **Palupi**tan na ng bara | **A-U-I**-A-A-A-A-A |
| **Kahit pabori**to ka ng masa | **A-I-A-O-I**-O-A-A-A-A |
| ta**nga di na** to kagaya | A-**A-I-A**-O-A-A-A |

"Palupi" rhymes with "pabori" and "kahit pa" with "nga di na".

## What Changes

- When two lines in a row rhyme at the end, the finder also looks at the syllables before that end, at about the same place in both lines. Three syllables are enough there and they may stop inside a word.
- These are **possible multis**. They are listed in the review but start unticked, because most such matches are chance.
- Where two rhymes share a syllable, as on "pa", they become one multi whose syllables take the colours of each line they rhyme with.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: possible multis, their colours, and how the review shows them.

## Impact

- `apps/admin/src/pages/Verses`: `lib/find-multis.ts`, `lib/multis.ts`, `components/ReviewMultisModal.tsx`, their tests, `CLAUDE.md` and the changelog.
- No database, website or mobile app change, and no new dependency.
