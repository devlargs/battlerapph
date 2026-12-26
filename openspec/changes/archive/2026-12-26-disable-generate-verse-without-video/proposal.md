# Proposal

## Why

Battles can now be saved before their YouTube video is out. The Verses page still offers "Generate Verse" on them, although there is no audio to transcribe, so the click only adds a battle to the queue that then fails.

## What Changes

- On a battle with no YouTube video, the "Generate Verse" (or "Add to queue") button is disabled and its hover text says there is no video yet.
- It becomes usable once the battle has a video.

Out of scope: who sees the button, and the other row actions. The existing check when a transcription starts stays, for a video removed after queueing.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-generation`: "Who sees Generate Verse" says when the action is disabled; "Audio source" covers a video removed after queueing.

## Impact

- `apps/admin`: the Generate Verse button, its test, `CHANGELOG.md`.
- No migration, dependency or environment variable.
