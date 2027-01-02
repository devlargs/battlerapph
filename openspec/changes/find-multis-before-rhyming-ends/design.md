# Design

## Context

`findMultis` needs five syllables with all three sounds inside a phrase, and every draft ends at the end of a word. The examples in the proposal have three or four syllables and stop inside a word.

Measured read-only on 40 battles: of 2038 pairs of neighbouring lines that share their last three sounds, how many also match in the syllables before that, and how many would if the second line were swapped for an unrelated one.

| Match before the end | Real pairs | Swapped pairs |
| --- | --- | --- |
| 3 syllables, two sounds, anywhere | 54% | 51% |
| **3 syllables, two sounds, starts at most 2 syllables apart** | 39% | 34% |
| The same, starting at a word | 19% | 16% |
| 3 syllables, all three sounds | 8% | 7% |
| 4 syllables, two sounds | 22% | 17% |

No variant separates real rhymes from chance by sound alone, so a person has to decide.

The finished finder, on the same 40 battles (17662 lines): 1155 possible multis beside 11165 other drafts, which are the same as before in every battle, colours included. Only 14 lines are new in the review. Three in four possible multis have three or four syllables; the longest has 14. The slowest battle takes 31 ms to search and 122 ms to colour.

## Goals / Non-Goals

**Goals:** offer these rhymes without making wrong ones easy to approve, and without adding lines to the review that are not in it already.

**Non-Goals:** deciding which of them are meant.

## Decisions

- **Only beside a rhyming end.** Both lines must already rhyme on their last three syllables and follow each other. Nearly all such lines are in the review anyway.
- **Same place, counted from the start of the line,** at most two syllables apart. "Palupi" and "pabori" are exactly two apart.
- **Unticked at first.** Ticked, one click on Approve would publish mostly chance matches.
- **They get the room that is left.** The other drafts are placed first and keep their colours.
- **Overlapping ones are joined.** Two multis on a line cannot overlap, so "kahit pa" and "pabori" become "ka-hit-pa-bo-ri".
- **Colours follow each syllable's partner.** The finder marks syllables that rhyme with each other as one group, and a group has one colour. `colorMulti` only matches from the last syllable, which cannot colour "nga-di-na" after the start of "ka-hit-pa-bo-ri". A syllable of a saved multi gives its group its own colour.

## Risks / Trade-offs

- [A longer review] → only for lines that are already in it, and nothing has to be done about an unticked row.
- [Joining can make long multis] → measured with the finished finder; correct them in the form.
