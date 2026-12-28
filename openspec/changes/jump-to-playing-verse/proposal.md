# Proposal

## Why

While a battle plays in watch mode, a visitor who scrolls away has no direct way back to the line being said: synced view returns only after 2.5 seconds without scrolling, and plain view never does. Videos also open with an intro, often minutes long, and nothing offers to skip to the first verse.

## What Changes

- A "Jump to verse" button floats over the bottom of the lyrics while the video plays and the line being said is out of view. It brings that line back to the centre without moving the video.
- During the intro, the same button skips the video and the lyrics to the first verse.
- The button shows the time of the line it goes to, and is absent when the video is paused or the line is already in view.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `battle-watch-mode`: a button that jumps to the verse being said, or to the first verse during the intro

## Impact

- `apps/web`: watch mode lyrics sidebar, a new button and hook, tests, `CHANGELOG.md`
- The 2.5-second auto-scroll pause stays as it is
- Out of scope: the mobile app, and the lyrics on the battle page
- No new dependency, environment variable or migration
