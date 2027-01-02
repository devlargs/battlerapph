# Proposal

## Why

Generated transcripts often misspell the emcees who are battling ("O Nax" for Onaks), although the battle already knows their names. Fixing that by hand costs time in every battle, and there is no way to tell whether a change to the transcription makes it better or worse.

## What Changes

- Add a script, run by hand, that transcribes finished battles and scores the result against their corrected lines: word errors, emcee names, repeated lines and time taken.
- Telling Whisper the emcees' names before it transcribes was part of this change. It was measured, made more words wrong, and was left out (design.md).
- Correct misheard names of the battle's own emcees in generated lines, by sound, with plain code.
- The correction applies to Generate Verse and to Generate verse range.

Out of scope: an LLM pass, another or a trained model, changing lines that already exist, names of emcees who are not in the battle, and a remembered list of corrections (the next change).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-generation`: generated lines spell the names of the battle's emcees right.

## Impact

- `apps/admin/dev/generate-verse-plugin.mjs`: the `whisper-cli` arguments become a function the script shares.
- `apps/admin/src/api/generateVerse.ts`, `src/lib/generatedVerse.ts`, a new `src/lib/emceeNames.ts`, `pages/Verses/store/useVerseRanges.ts`.
- `apps/admin/dev/score-transcription.mjs`, only reads from the database.
- No new dependency, environment variable for the apps, or migration.
