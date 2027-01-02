# Tasks

## 1. Score

- [ ] 1.1 Move the `whisper-cli` arguments into an exported function in `generate-verse-plugin.mjs`; the endpoint tests pass unchanged
- [ ] 1.2 Add `tools/src/score-transcription.mjs` with its pure scoring part tested by `node --test` in `npm run test`
- [ ] 1.3 Score both battles with the present setup and record the result in design.md

## 2. Names

- [ ] 2.1 Add `src/lib/emceeNames.ts` and use it in `segmentsToVerseLines`; unit tests cover the spec's scenarios
- [ ] 2.2 Accept and check `names` in the endpoint and build the prompt; endpoint tests cover the arguments with and without names and refused input
- [ ] 2.3 Send the battle's emcees from Generate Verse and Generate verse range; typecheck and tests pass
- [ ] 2.4 Score again, apply the ship rule and record the result in design.md

## 3. Finish

- [ ] 3.1 Update `apps/admin/CLAUDE.md` (the `-mc 0` rule, the script) and `apps/admin/CHANGELOG.md`
- [ ] 3.2 Run the real endpoint once on a range; root `npm run test` and `npm run typecheck` pass, and a build has no generate-verse code
