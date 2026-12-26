# Design

## Context

`dev/generate-verse-plugin.mjs` runs yt-dlp and reports any non-zero exit as
`{"step":"error","stage":"download"}` with its last error line. The runner in
`useTranscriptionQueue.ts` marks the battle failed and starts the next one.
Only an unreachable or busy local service is retried
(`TranscriptionUnavailableError`, every 5 seconds).

Checked on 2026-12-26 with yt-dlp 2026.12.06 and no cookies: `V5Qqcyu06Rs`,
which had failed in the queue, and `6c08d7qImP0` (id read from a screenshot)
both resolved to an audio format. So the block had passed by itself. How long
it lasted is not known.

## Goals / Non-Goals

**Goals:** a block costs waiting time, never a list of failed battles.

**Non-Goals:**
- Getting around the check: no proxies, no switching of YouTube clients.
- Reading cookies from the browser by default. That ties the downloads to a
  personal Google account, which YouTube may then restrict. The existing
  `YOUTUBE_COOKIES_FILE` stays the opt-in.
- Spacing out downloads. Transcribing already puts time between them, and there
  is no evidence of which gap would be enough.

## Decisions

### 1. The plugin recognises the block
It sees all of yt-dlp's stderr, so it decides. "confirm you're not a bot" (with
a straight or curly apostrophe), "HTTP Error 429" and "rate-limited by YouTube"
give `{"step":"error","stage":"blocked","message":"…"}` with our own sentence.
"Sign in to confirm your age" must not match. Matching is a pure exported
function, so it can be tested without yt-dlp.
*Alternative:* matching the message in the browser, which only gets one line.

### 2. The pause belongs to the queue, not to a battle
`generateVerse.ts` throws `YoutubeBlockedError` for that stage. The runner puts
the battle back to `waiting` in place and stores `{ until, refusals }` under
its own `localStorage` key, mirrored by the store and followed through the
`storage` event like the list.
*Alternative:* holding on the running entry, as for an unreachable service.
Stopping that battle would then start the next one into the same block.

### 3. Waiting
The delay is 15, 30, then 60 minutes by `refusals`. The runner waits until
`until` has passed, the pause is cleared (Try now, or nothing waiting any more)
or it is stopped. It compares with the clock at short intervals instead of one
long timer, so a computer that slept goes on soon after waking. Try now sets
`until` to now and keeps `refusals`, so another refusal still waits longer.
Reaching `transcribing` deletes the pause.

### 4. Staying awake
`caffeinate` runs per job today. After a blocked answer the plugin keeps it
running until the next job starts, or for 65 minutes, just over the longest
pause. The plugin needs no new endpoint for this.

### 5. Panel
A notice above the list, in the console's Mantine style: "YouTube is refusing
downloads for now, because there were many in a row. Trying again at 3:45 PM."
with **Try now**. The launcher reads "Paused · 15 left" with a pause icon in
place of the spinner. The hidden status text announces the pause once.

## Risks / Trade-offs

- [YouTube or yt-dlp rewords the message] → the battle fails with the raw
  reason as today; the patterns sit in one place.
- [The block lasts for hours] → one request an hour, and the README describes
  the cookies file.
- [The queue is emptied during a pause] → the Mac may stay awake for up to 65
  minutes more.
