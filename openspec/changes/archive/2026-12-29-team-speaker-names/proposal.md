# Proposal

## Why

In a team battle an admin can set a verse's speaker to a whole side, such as "Shehyee/Smugglaz". The site matches a speaker only to a single emcee, so it treats a side as unidentified and guesses: the speaker with the most lines gets the first emcee in the list. In "Loonie/Abra vs Shehyee/Smugglaz" that puts Abra's name on every Shehyee/Smugglaz verse, whatever the admin saves.

## What Changes

- A speaker that names two or more of the battle's emcees together is recognised as that side and shown under the side's name, in any member order or spacing.
- In watch mode, a side that speaks together is one choice in the emcee filter, in place of its members.
- A speaker typed by an admin is never replaced with a different emcee's name. Only numbered placeholders ("SPEAKER 03") are guessed.
- In a battle with more than two voices, placeholders are no longer guessed once any emcee or side is identified.
- Emcee names match when they differ only in spaces, punctuation or capitals ("Johndelo" and "John Delo").
- Out of scope: storing team sides in the database, and editing any battle's transcript.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `battle-detail`: how transcript speakers are named in team battles, and when placeholders are guessed
- `battle-watch-mode`: the emcee filter offers a side that speaks together

## Impact

- `packages/data`: speaker matching and the lyrics mapping, shared by the website and the mobile app
- `apps/web`: `battle-view.ts`, `CHANGELOG.md`
- No database, dependency or environment variable change
