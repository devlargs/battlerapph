# Tasks

## 1. Transcription service

- [ ] 1.1 Pass `-mc 0` to whisper-cli and `--abort-on-unavailable-fragments` to yt-dlp, and answer `done` with the audio's length; verify by running `qTxu9t8edV8` through the endpoint
- [ ] 1.2 Accept `start` and `end`, cut with ffmpeg, shift times back, refuse a start past the video, and let a range wait for its turn; verify with plugin tests using stand-in tools, and a real 17:56 to end run

## 2. Lines

- [ ] 2.1 Add the pure gap finder and the by-time insertion; verify with unit tests
- [ ] 2.2 Add `generateVerseRange` to `src/api/generateVerse.ts` and return gaps from both functions; verify through component tests

## 3. Console

- [ ] 3.1 Name the gaps in the queue entry; verify in `VersesTable.test.tsx`
- [ ] 3.2 Add the range store, button and form to the verse editor; verify with component tests for each scenario and a look in the browser in light and dark, wide and narrow
- [ ] 3.3 Update `README.md`, `CLAUDE.md` and `CHANGELOG.md` in `apps/admin`

## 4. Integration

- [ ] 4.1 Run the root typecheck and tests and the admin lint; build the admin and verify `dist` contains none of the feature
