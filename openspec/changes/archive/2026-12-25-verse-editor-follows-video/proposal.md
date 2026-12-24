# Proposal

## Why

In the verse editor a line can start the video, but the video never moves the editor. While it plays, the highlighted and ticked line stays where it was, so an admin checking lyrics against the video has to find and tick every line by hand before setting its speaker or round.

## What Changes

- While the battle video plays, the highlight and tick move to the line being said, and the list scrolls to keep it in view.
- The bar for the selected line (Set speaker, Set round, delete) therefore always acts on the line being said, and waits while it is being used.
- Lines the admin picked, typing and manual scrolling are never overridden.
- "Set speaker" and "Set round" go back to empty after each use, so the same choice can be applied to the next line.

Out of scope: writing timestamps from the video, the website's lyrics (they already follow), and a switch to turn following off.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: the line selection follows the video.

## Impact

- `apps/admin`: the YouTube player hook, the floating player, the editor workspace. No database, website or dependency change.
