# Proposal

## Why

In watch mode "Jump to verse" is offered during the intro and, in normal playback, never again: the lyrics keep the line being said in view, so the only later case (scrolled away) does not come up. Battles still have about eight breaks of 15 seconds or more after the first line (crowd reactions, hosts, round changes), and nothing offers to skip them.

## What Changes

- During a long break between two lines, "Jump to verse" is shown with the time of the next line, and pressing it moves the video and the lyrics there.
- The button for a visitor who scrolled away keeps working as it does and comes first: it never moves the video.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `battle-watch-mode`: "Jump to verse" also skips long breaks between lines

## Impact

- `apps/web`: lyrics sidebar, a new pure helper, tests, `CHANGELOG.md`
- Out of scope: the mobile app, and skipping breaks automatically
- No new dependency, environment variable or migration
