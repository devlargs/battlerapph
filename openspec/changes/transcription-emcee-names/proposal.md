# Proposal

## Why

Generated transcripts often misspell the emcees who are battling ("O Nax" for Onaks), although the battle already knows their names. Fixing that by hand costs time in every battle, and there is no way to tell whether a change to the transcription makes it better or worse.

## What Changes

- Add a script, run by hand, that transcribes finished battles and scores the result against their corrected lines: word errors, emcee names, repeated lines and time taken.
- Tell Whisper the names of the battle's emcees before it transcribes, without giving up the protection against endlessly repeated lines. This ships only if the score improves.
- Correct misheard names of the battle's own emcees in generated lines, by sound, with plain code.
- Both apply to Generate Verse and to Generate verse range.

Out of scope: an LLM pass, another or a trained model, changing lines that already exist, names of emcees who are not in the battle, and a remembered list of corrections (the next change).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-generation`: generated lines use the names of the battle's emcees.

## Impact

- `apps/admin/dev/generate-verse-plugin.mjs`: accepts names, passes them to `whisper-cli`.
- `apps/admin/src/api/generateVerse.ts`, `src/lib/generatedVerse.ts`, a new `src/lib/emceeNames.ts`, `pages/Verses/store/useVerseRanges.ts`.
- `tools/src/score-transcription.mjs`, only reads from the database.
- No new dependency, environment variable for the apps, or migration.
