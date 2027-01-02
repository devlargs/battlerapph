# Tasks

## 1. Score

- [x] 1.1 Move the `whisper-cli` arguments into an exported function in `generate-verse-plugin.mjs`; the endpoint tests pass unchanged
- [x] 1.2 Add `apps/admin/dev/score-transcription.mjs` with its pure scoring part in `transcript-score.mjs`, tested in `npm run test`
- [x] 1.3 Score both battles with the present setup and record the result in design.md

## 2. Names

- [x] 2.1 Add `src/lib/emceeNames.ts` and use it in `segmentsToVerseLines`; unit tests cover the spec's scenarios
- [x] 2.2 Try the emcees' names in Whisper's prompt and score it; removed by the ship rule, result in design.md
- [x] 2.3 Use the battle's emcees in Generate Verse and Generate verse range; typecheck and tests pass
- [x] 2.4 Score the corrected names and record the result in design.md

## 3. Finish

- [x] 3.1 Update `apps/admin/CLAUDE.md` (the `-mc 0` rule, the script) and `apps/admin/CHANGELOG.md`
- [x] 3.2 Run the real endpoint once on a range; root `npm run test` and `npm run typecheck` pass, and a build has no generate-verse code
