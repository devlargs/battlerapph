# Tasks

## 1. Transcription service

- [x] 1.1 Pass `-mc 0` to whisper-cli and `--abort-on-unavailable-fragments` to yt-dlp, and answer `done` with the audio's length; verify the whole `qTxu9t8edV8` with the same whisper-cli arguments, and the arguments and length with stand-in tools
- [x] 1.2 Accept `start` and `end`, cut with ffmpeg, shift times back, refuse a start past the video, and let a range wait for its turn; verify with plugin tests using stand-in tools, and a real 17:56 to end run

## 2. Lines

- [x] 2.1 Add the pure gap finder and the by-time insertion; verify with unit tests
- [x] 2.2 Add `generateVerseRange` to `src/api/generateVerse.ts` and return gaps from both functions; verify through component tests

## 3. Console

- [x] 3.1 Name the gaps in the queue entry; verify in `VersesTable.test.tsx`
- [x] 3.2 Add the range store, button and form to the verse editor; verify with component tests for each scenario and a look in the browser in light and dark, wide and narrow
- [x] 3.3 Update `README.md`, `CLAUDE.md` and `CHANGELOG.md` in `apps/admin`

## 4. Integration

- [x] 4.1 Run the root typecheck and tests and the admin lint; build the admin and verify `dist` contains none of the feature
