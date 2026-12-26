# Tasks

## 1. Transcription service

- [x] 1.1 Recognise a YouTube block in `apps/admin/dev/generate-verse-plugin.mjs` and answer with stage `blocked` and a short message; verify with a unit test covering both apostrophes, 429, the rate-limit text, and age-restricted, private and removed videos as non-blocks
- [x] 1.2 Keep `caffeinate` running after a blocked answer until the next job or 65 minutes; verify with a fake yt-dlp (`YT_DLP_PATH`) that prints the bot message, and `pmset -g assertions`

## 2. Queue

- [x] 2.1 Throw `YoutubeBlockedError` from `src/api/generateVerse.ts` for stage `blocked`; verify through the queue tests
- [x] 2.2 Add the stored pause to `useTranscriptionQueue.ts` (battle back to waiting in place, 15/30/60 minutes, Try now, reset after a successful download, end when nothing waits, kept over a reload and across tabs); verify with fake-timer tests in `VersesTable.test.tsx` for each scenario of the spec

## 3. Console

- [x] 3.1 Show the pause in `TranscriptionQueue.tsx` (launcher text and icon, notice with reason and time, Try now, status text); verify with component tests and a look in light and dark, wide and narrow
- [x] 3.2 Update `README.md`, `CLAUDE.md` and `CHANGELOG.md` in `apps/admin`, including how to set `YOUTUBE_COOKIES_FILE` and its account risk; verify they match the behaviour

## 4. Integration

- [x] 4.1 Run the root typecheck and tests and the admin lint; build the admin and verify `dist` contains neither the endpoint nor the queue
