# Tasks

## 1. Transcript formatter

- [ ] 1.1 Export `generateLineUid` from `apps/admin/src/api/verse-normalization.ts`, and verify the existing `verse-normalization.test.ts` still passes
- [ ] 1.2 Add `apps/admin/src/lib/generatedVerse.ts` with `segmentsToVerseLines` (noise-tag stripping, whitespace, trailing periods, empty and repeated segments, word-boundary split with token or even-spread times, seconds to 0.01, ids from 1, `vln_` uids, `roundNumber: null`, speaker "Unassigned"), per design decision 4
- [ ] 1.3 Add `generatedVerse.test.ts` covering each spec scenario under "Generated lines use the stored line format", "Transcript text is cleaned" and "Long segments split into bars", plus that the output passes `buildSaveBattleVersesArgs` without error. Verify with `npx turbo run test --filter=battlerapph-admin`

## 2. Local transcription endpoint

- [ ] 2.1 Add `apps/admin/dev/generate-verse-plugin.mjs` (`apply: 'serve'`, `POST /__dev/generate-verse`): validate `youtubeId`, refuse a parallel job with 409, use a temp dir removed in `finally`, run yt-dlp, then ffmpeg to 16 kHz mono WAV, then whisper-cli with `-ojf -ml -sow`, all via `spawn` with argument arrays. Stream NDJSON steps and kill the children when the request closes. Use `node:path`/`os.tmpdir()` so it works on Windows too
- [ ] 2.2 Check the setup up front: missing `WHISPER_CLI_PATH`/`WHISPER_MODEL_PATH`, or a missing yt-dlp/ffmpeg, answers `{step:'error', stage:'setup'}` naming the variable or tool
- [ ] 2.3 Wire the plugin into `apps/admin/vite.config.mjs` with `loadEnv(mode, process.cwd(), '')`, passing only the Whisper, yt-dlp, ffmpeg and cookies values. Verify `npm run build -w battlerapph-admin` succeeds and `grep -r "generate-verse" apps/admin/dist` finds nothing
- [ ] 2.4 Add the server-only variables with comments to `apps/admin/.env.example`, and document the local setup (brew install yt-dlp ffmpeg, build whisper.cpp, download a model) in `apps/admin/README.md` and `apps/admin/CLAUDE.md`
- [ ] 2.5 Smoke-test with `npm run admin` and `curl -N -X POST localhost:5173/__dev/generate-verse -d '{"youtubeId":"<id>"}'` on a short battle, and verify the NDJSON steps end in `done` with segments that have `offsets.from`

## 3. Generate Verse in the Verses list

- [ ] 3.1 Add `apps/admin/src/api/generateVerse.ts`: an NDJSON stream reader for the endpoint, plus `generateBattleVerse(battle)`. It re-reads the verses (refusing when lines exist or there's no `youtubeId`), formats them and calls `saveBattleVerses` with the clicked-time `baseRevision`. Errors are mapped through `handleApiError` (the stale message included)
- [ ] 3.2 In `VersesTable.tsx`, show a "Generate Verse" button when `import.meta.env.DEV && role === 'superadmin' && row.status === 'EMPTY'`. It asks for confirmation, then opens a progress modal (downloading, transcribing, saving, then success or the failed step's message). Disable it while a generation runs, and invalidate the battles list on success
- [ ] 3.3 Add component tests for the button's visibility (superadmin vs admin, Empty vs In Progress, DEV stubbed off), cancel saving nothing, a stale save showing the "changed somewhere else" message, and success refreshing the row. Verify they pass with the admin test run
- [ ] 3.4 Add a user-facing line under `## [Unreleased]` in `apps/admin/CHANGELOG.md`

## 4. Retire the old script

- [ ] 4.1 Delete `tools/src/generate-verse.mjs` and the `generate:verse` script from `tools/package.json`. Update the mentions in `supabase/CLAUDE.md` and the root `CLAUDE.md` tools row to point at the Generate Verse button. Verify `grep -rn "generate-verse.mjs\|generate:verse" --exclude-dir=node_modules --exclude-dir=openspec .` finds nothing

## 5. Integration check

- [ ] 5.1 Run `npm run test` and `npm run typecheck` from the root, and both pass
- [ ] 5.2 Locally, as superadmin, generate a verse for a real Empty battle. Verify the status becomes In Progress, the editor shows "Unassigned" lines with times that seek the player to the right bar, and the website does not show the battle's lines while it's unpublished
