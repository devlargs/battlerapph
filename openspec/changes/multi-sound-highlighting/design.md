# Design

## Context

A rhyme tag is a line id and syllables with a word, a colour and a position.
Nothing records why two syllables share a colour. Highlighting text in a line
already opens a form to add a highlight reference.

## Decisions

- **A mode, not a second button in the reference form.** With Highlight multis
  on, highlighting opens the multi form instead of the reference form, so
  tagging line after line is highlight, check, Enter. Off, nothing changes.
- **Two text fields: syllables and sounds**, in the notation the admin already
  uses (`daw-tong-kee-lan`, `A-O-I-A`). Both are prefilled. The sounds follow
  the syllables until they are edited by hand.
- **Sounds are the five vowels; E equals I and O equals U when compared.**
  Filipino multis treat them as the same sound (vet-ng-pu-ssy, ben-ta-pu-ri,
  hev-sa-q-c are one multi). What was typed is stored.
- **Guesses are simple.** First vowel of the syllable; `ng` is A; single
  letters read as their English name (Q is U, C is I); no vowel gives `?`,
  which has to be corrected. No dictionary: English spelling will sometimes be
  wrong, which is why the field is editable.
- **Rhyme = common ending of at least two syllables.** Comparing from the end
  lets a multi of four match the last four of eight. Among multis within 16
  lines the longest match wins, then the nearest; only when none rhymes is the
  rest of the battle searched. Nearby first, because those are read together.
- **Colours of the syllables that do not match** come from the palette without
  the matched colours, those not used within 16 lines first, then the ones used
  furthest away. With more syllables than colours the leading ones repeat: the
  colour of a syllable with the same sound when there is one, never that of the
  next syllable. The ending, which others rhyme with, stays distinct.
- **Saving over an existing multi replaces it.** The website skips overlapping
  syllables, so a longer multi highlighted over a short one would be hidden.
- **`sound` is stored per syllable**, optional. Only storing colours would lose
  the admin's corrections for later matching. Old tags are guessed on read.

## Risks

- Three distinct sounds make short accidental matches common. The effect is
  only that equal endings get equal colours, and the form names the match.
