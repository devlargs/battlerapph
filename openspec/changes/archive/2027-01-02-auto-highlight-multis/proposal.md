# Proposal

## Why

Multis are tagged one highlight at a time, so only 4 battles have any (89 tags). The editor already knows which syllables rhyme; it could find the multis itself and leave the admin to check them.

Its guesses also come from spelling alone, so words that are said differently come out wrong, and a correction is forgotten once it is saved:

| Text | Guessed today | Said |
| --- | --- | --- |
| imagery | i-ma-ge-ry, I-A-E-I | i-mage-ry, I-I-I |
| Blades of Chaos | Bla-des-of-Cha-os, A-E-O-A-O | Blades-of-Cha-os, E-O-E-O |

## What Changes

- After every save, automatic or by the Save button, the verse editor looks for multis in the lines that changed and keeps them as **drafts**. Lyrics are saved as before and never wait for a review.
- A **Review multis** button shows how many drafts there are. The Save button opens the review by itself when there are any; an automatic save only updates the number.
- In the review the admin corrects, leaves out or approves each draft. Only approved multis are saved, so the website never shows one that no admin approved.
- A **Find multis** button makes drafts for selected lines or the whole battle, for lyrics that were saved earlier.
- A saved multi can be edited, instead of only deleted and typed again.
- A new **Multi Sounds** page holds the knowledge base: words and phrases with their syllables and sounds, used before the spelling guess. A correction can be added to it from the form.
- Editing a line's text no longer blocks saving when the line has a multi: the multi moves with its words, or is removed when they are gone.

Out of scope: multis in the middle of a line (still tagged by highlighting), corrections by website visitors, listening to the audio, AI services, and tagging existing battles in bulk.

## Capabilities

### New Capabilities

- `multi-sounds`: the knowledge base of how words and phrases are split and said in a multi, and the admin page for it.

### Modified Capabilities

- `verse-editing`: draft multis after a save and on demand, their review, editing saved multis, remembering corrections, and multis that follow text edits.
- `content-permissions`: who may read and change the multi sounds.

## Impact

- `apps/admin`: the verse editor (`pages/Verses`), a new `pages/MultiSounds` and `api/multiSounds.ts`, `Router.tsx`, `NavBar.tsx`, tests, docs and changelog.
- `supabase`: one migration for the `multi_sounds` table, its migration check, docs and changelog.
- The website and the mobile app do not change: approved multis are ordinary rhyme tags.
- `merge-verses-and-battles` also edits `BattleVersesPage.tsx` and `NavBar.tsx`. The two do not conflict in behaviour; whichever is built second merges those files.
- No new dependency or environment variable.
