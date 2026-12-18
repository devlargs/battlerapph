# Proposal

## Why

In the admin Battles list, each battle's name opens its YouTube video in a new browser tab. Checking several battles in a row (for example, to fill in winners) leaves a pile of tabs open. Admins only need to watch one video at a time.

## What Changes

- Clicking a battle's name in the admin Battles list opens the video in a floating player inside the console instead of a new tab.
- Only one video plays at a time: clicking another battle's name replaces the video in the open player.
- The player can be closed; it stays open while the admin keeps working in the console (the list stays usable behind it).
- A battle with no readable video link still shows its name as plain text.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `battle-management`: the "Battle list" requirement changes from "opens in a new tab" to "plays in a single floating in-app player that the next click replaces".

## Impact

- `apps/admin`: the battle name link, a new floating player component mounted in the console layout, and a small shared store for the current video.
- No new dependencies, no new environment variables. The admin's Content-Security-Policy already allows `https://www.youtube.com` frames.
