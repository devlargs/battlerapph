# Design

## Context

`resolveSyllableSpans` finds each typed syllable with `indexOf`. Saving checks that the line's text at the position equals the syllable's word, ignoring case. The website and the mobile app colour the text between `start` and `end`.

## Goals / Non-Goals

**Goals:** accept syllables that cross words, in both places the multi form is used.

**Non-Goals:** guessing such splits. "iyong stilo" is still offered as "i-yong-sti-lo"; the admin decides how it is said.

## Decisions

- The unbroken search runs first, and the search across words only when it finds nothing. Always allowing both could move an existing split to a place that is closer only by accident.
- Between two letters of a syllable, anything that is not a letter or a number may be skipped, so "iyong, stilo" works too.
- The saved word is the line's own text ("yong s"), not what was typed ("yongs"). The saving rule and the marks in the editor then hold as they are, and the stored shape does not change.
- The highlighted text is still searched before the whole line, in both ways.

## Risks / Trade-offs

- A mistyped syllable can now match across two words by accident. The coloured preview shows where it landed before saving.
