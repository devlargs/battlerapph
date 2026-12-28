# Design

## Context

`buildSpeakerMetaMap` maps each transcript speaker to an index in `video.artists` (the battle's emcee aliases). That index drives the transcript headings, watch navigation, colours, emcee filter and video clips, on web and mobile. Speakers with no exact alias match are ranked by line count and given the free slots, whether they are placeholders or real names.

## Goals / Non-Goals

**Goals:** a saved speaker name is always the name shown; every consumer gets the fix from one place.

**Non-Goals:** recording sides in the database; changing battles whose transcript has only placeholders.

## Decisions

- **Build sides into `video.artists`.** When the lyrics are mapped, a speaker made only of the battle's emcees joined by `/`, `&`, `,` or `+` replaces its members in the list. A member who also has lines alone stays. Headings, colours and the filter then work unchanged. The alternative, a separate team index, needs every consumer on both apps to change.
- **Compare by key, not text.** The key ignores case, spaces, punctuation and member order, so "Abra / Loonie" and "Loonie/Abra" are one side. This also keeps "Johndelo" matched to "John Delo", which only worked through the guess.
- **Guess only for `SPEAKER <n>`.** With more than two voices, guess only when none is identified, because a wrong slot is likely. One-on-one battles still fill the one remaining slot.

## Risks / Trade-offs

- [A misspelt emcee in a one-on-one loses the guess] → it now shows as typed, which is what the admin entered. Compare old and new names over every live transcript before finishing.
