# Proposal

## Why

Generate Verse drafted Poison13 vs Keelan (35:25) only up to 17:56 and
reported success. The audio was complete. Whisper had fallen into a loop: it
wrote "Di na katayo, parang binaldato" about once a second from 17:55 to the
end, because it is fed its own previous text as context. The clean-up then
merged those repeats into one line, so the loss looked like a normal ending.

There is also no way to transcribe only the missing part. Generate Verse works
on Empty battles only.

## What Changes

- Whisper no longer gets its own previous text as context, so a loop cannot
  carry on through the rest of a video. On that battle the whole 35 minutes
  come out, in 230 seconds instead of 478.
- An audio download with a missing part fails instead of going on without it.
- A finished battle in the queue names every stretch of a minute or more that
  got no lines, so an incomplete draft can no longer pass for a complete one.
- Superadmins get a **Generate verse range** button in the verse editor, next
  to **Add line**. It transcribes the video from a start time to an end time
  and adds the lines to the open transcript as an edit that can be undone and
  is saved with **Save**.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-generation`: whole-video transcription, reported gaps, and generating
  a range from the editor.

## Impact

- `apps/admin`: the dev-server plugin, the Generate Verse API module, the
  queue entry, the verse editor, tests, README, `CLAUDE.md` and changelog.
- Local development only; builds still contain none of it.
- No migration, dependency or environment variable.
- The lines already saved for Poison13 vs Keelan are not changed by this. The
  new button fills in the rest.
