# Proposal

## Why

A review can have hundreds of draft multis, one per row. A line with four multis is listed four times, and "rhymes with line 129" does not show which words of line 129 are meant. Checking them is slow.

## What Changes

- The review gets two views. **By line**, the new one it starts with, lists each line once with all its multis highlighted together. Below the text each multi has its own checkbox, sounds, rhyme and Edit, and the line has one checkbox for all of them. **One by one** is the list as it is today. The browser remembers the choice.
- Pointing at "rhymes with line 129" makes the multi and what it rhymes with stand out in the list. When a rhyming line is not in sight, it is shown next to the pointer instead.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: the views of the review, and showing what a draft rhymes with.

## Impact

- `apps/admin/src/pages/Verses/components`: `ReviewMultisModal.tsx`, its styles, a new `ReviewMultisList.tsx`, tests, `CLAUDE.md` and the changelog.
- Which multis are found, and how they are approved and saved, does not change. No database, website or mobile app change, and no new dependency.
