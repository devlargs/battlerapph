# Design

## Context

`findMultis` compares the last syllables of lines up to two apart and gives each line at most one draft. `mergeDrafts` and the left-out list work per line for that reason.

There are only three distinct vowel sounds (A, E/I, O/U), so short matches inside lines are mostly chance. Measured read-only with a prototype: tags found on the 89 saved ones (10 of them inside a line), the rest on 12 other battles. "Chance" is the share of lines flagged when a line is compared with lines 60 away instead.

| Rule | Tags found | Inside a line | Lines flagged | Drafts per line | Chance |
| --- | --- | --- | --- | --- | --- |
| Line ends, 3 syllables (today) | 68 | 0 | 32% | 0.32 | 16% |
| Phrase ends, 3 | 73 | 4 | 47% | 0.61 | 34% |
| Phrase ends 3, elsewhere 4 | 68 | 3 | 73% | 1.48 | 68% |
| Phrase ends 3, elsewhere 4 with all three sounds | 74 | 5 | 59% | 0.96 | 49% |
| **Phrase ends 3, elsewhere 5 with all three sounds** | 74 | 5 | 55% | 0.81 | 42% |

The finished finder, which places matches in pairs, measured the same way: 74 tags found (5 inside a line), 52% of lines flagged, 0.73 drafts per line, every draft with a partner. The largest battle (897 lines) is searched in 21 ms and its 552 drafts coloured in 57 ms.

## Goals / Non-Goals

**Goals:** find multis at the start, middle and end of a line, and several in one line, without flooding the review.

**Non-Goals:** finding every multi. Short rhymes in the middle of a phrase stay a job for Highlight multis.

## Decisions

- **Two lengths.** Where both sides end a phrase (the line's end, punctuation, or the end of a saved multi), three syllables are enough, as today. Anywhere else five are needed, with all three vowel sounds among them. A match always ends at the end of a word.
- **A line is compared with itself** as well as with the two shown lines before and after. The two sides may not overlap.
- **Drafts are placed in pairs, best first:** phrase ends before the rest, then the longest, then the closest. A pair is dropped when one side has no room left, so a draft does not point at a rhyme that is not offered. A match may be shortened to the room that is left while it is still long enough.
- **Left-out drafts are remembered by place in the line,** not by line, until the line changes.
- **Two ticked drafts never overlap.** Ticking or correcting one unticks those it overlaps, because only one could be shown.
- **All drafts still start ticked,** so the review works as it does now.

## Risks / Trade-offs

- [More drafts to check, and more chance ones] → the stricter rule away from phrase ends; nothing is saved without approval.
- [Transcripts without punctuation have fewer phrase ends] → the longer rule still applies to the whole line.
