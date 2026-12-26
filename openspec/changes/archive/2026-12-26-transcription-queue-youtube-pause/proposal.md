# Proposal

## Why

After about eleven battles in a row, YouTube answered every download with
"Sign in to confirm you're not a bot". The queue treated that as a fault of
each battle, so it ran the remaining 15 into the same block within moments and
marked them all failed. The block is temporary: the two videos checked later
could be fetched again with no change to the setup. The queue should wait for
it to pass.

## What Changes

- When YouTube refuses a download because of too many requests, the **queue
  pauses** instead of failing the battle. The battle keeps its place and
  nothing else is tried in the meantime.
- The queue tries again by itself after 15 minutes, then 30, then every 60,
  until a download succeeds.
- The floating button and the panel say the queue is paused, why, and when it
  tries again, with a **Try now** button.
- One short sentence replaces yt-dlp's paragraph of command-line advice.
- On macOS the computer also stays awake during the pause, so a queue left
  overnight still finishes.
- The README explains the block and the existing optional
  `YOUTUBE_COOKIES_FILE` setting for when it keeps coming back.

Problems of one video (private, removed, age-restricted) still fail that
battle only.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-generation`: a YouTube block pauses the queue instead of failing
  battles, and the computer stays awake through the pause.

## Impact

- `apps/admin`: the dev-server plugin, the Generate Verse API module, the
  queue store and panel, tests, README, `CLAUDE.md` and changelog.
- Local development only; builds still contain none of it.
- No migration, dependency or environment variable is added.
- Battles that already failed are not requeued by themselves; **Retry failed**
  does that.
