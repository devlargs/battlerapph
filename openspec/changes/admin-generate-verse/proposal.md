# Proposal

## Why

Each battle's transcription starts from an empty editor. The only shortcut is
`tools/src/generate-verse.mjs`, which is run by hand from a terminal. It also
writes one untimed blob of text to the legacy `battles.verse` column, but the
editor, the website and search read timed lines from `battles.verses`. A
superadmin should be able to start a new battle from the admin console in one
click and get a draft stored exactly the way hand-made lines are stored.

## What Changes

- A **Generate Verse** button on the Verses list for battles with status
  Empty. It is shown only to superadmins and only when the admin console runs
  locally (`npm run admin`). The production and staging builds never show it.
- Clicking it (after confirmation) transcribes the battle's YouTube audio on
  the machine running the console. It uses yt-dlp, ffmpeg and
  [whisper.cpp](https://github.com/ggml-org/whisper.cpp), with progress shown
  while it runs.
- The transcript is turned into verse lines in the stored format: one line per
  bar, with a sequential `id`, a `vln_<uuid>` `uid`, a `timestamp` in seconds
  from Whisper's segment start, `roundNumber` null and the placeholder speaker
  **Unassigned**. The text is cleaned: whitespace collapsed, Whisper noise tags
  such as `[Music]` and `(applause)` removed, trailing periods dropped and
  repeated hallucinated lines collapsed.
- The lines are saved through the normal verse save, with the same validation
  and the same stale-version check. The battle becomes In Progress, and
  generating never overwrites lines that already exist.
- **BREAKING (tooling only)**: `tools/src/generate-verse.mjs` and its
  `generate:verse` script are removed, since they wrote the legacy column. The
  docs that mention them point to the button instead.

## Capabilities

### New Capabilities
- `verse-generation`: drafting a new battle's verse lines from its YouTube
  audio with a local speech-to-text run: who can use it, when it is offered,
  and how the transcript becomes stored lines.

### Modified Capabilities
<!-- none: the verse save rules in verse-editing are reused unchanged -->

## Impact

- `apps/admin`: a Vite dev-server plugin (serve only) that runs yt-dlp and
  whisper.cpp. Also the transcript-to-lines formatter with tests, the button
  and progress modal in the Verses table, `.env.example` entries (server-side,
  not `VITE_`), README/CLAUDE.md and CHANGELOG.
- `tools`: the generate-verse script and the `generate:verse` npm script are
  removed. `supabase/CLAUDE.md` is updated to match.
- No migration, no edge function, no new npm dependency. The local machine
  needs yt-dlp, ffmpeg, a whisper.cpp build (`whisper-cli`) and a ggml model.
