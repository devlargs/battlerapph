# Proposal

## Why

Emcees reference well-known schemes, like Mhot's "12 month bars". The verse editor has a "Verse group" reference, but it cannot really be used: the list is empty until something is typed, and it only looks for the exact text in the group's name. Typing "12-month-bars" or "Mhot" finds nothing. Once picked, a group of another battle shows as an id.

On the website, a verse group chip opens a new tab. The video being watched keeps playing, and the new one may not start.

## What Changes

- The target verse group list shows every verse group as soon as it opens, and finds one by the words of its name, its emcee or its battle, in any order and ignoring punctuation.
- A picked group of another battle is shown by its name and battle, not by an id.
- In watch mode, clicking a verse group chip pauses the video and goes to the group in the same tab, where the video plays from the group's start. A group of the same battle plays in place.
- Going back returns to the moment the visitor left.
- The chip of a group in another battle names the battle.

Out of scope: other reference chips (lines, battles, emcees, events, external links) still open a new tab. The mobile app's behaviour does not change, except that it also shows the battle's name on the chip.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: finding and naming the verse group a reference points at.
- `battle-watch-mode`: what a verse group chip does.

## Impact

- `apps/admin`: the verse group select, its query and the reference chips.
- `packages/data/src/lyrics/references.ts`: chip label and the start time in watch links.
- `apps/web`: reference chips, the watch page and the player.
- No migration, new dependency or environment variable. The watch page stays `noindex`, so search is not affected.
