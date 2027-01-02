# Design

## Context

There are only three distinct vowel sounds, so many matches are luck. How many can be measured without judging each one: lines at least 50 apart by the same speaker do not rhyme with each other on purpose, so their matches show how often luck makes one. If a kind of match is found 100 times in neighbouring lines and luck explains 4, it is 96% certain.

## Goals / Non-Goals

- Goal: "rhymes with" is true at least 95 times in 100, also on battles that were not used to choose the rule.
- Non-goal: marking every real rhyme. Those that cannot be told from luck stay "may rhyme with".

## Decisions

- **Only line endings can be certain.** Of matches at the end of a phrase or inside a line 50 to 90% are luck, and none of the signals below brought a useful number of them to 95%.
- **A score of the consonants.** Over the syllables that match and are not in the same word: 1.9 for each pair that ends in the same kind of consonant, 0.9 if that is a nasal (words in -an, -in and -ang are everywhere) and 0.2 if both end open; 0.4 for equal first consonants. Then 1.1 if the last consonant of both lines is equal, minus 0.1 per syllable the lines differ in length (up to 6), minus 0.25 for lines two apart, plus 0.3. From 2.7 on a match is certain. At least three syllables must be in different words, and the last words must differ. The weights come from a logistic regression of neighbouring against distant pairs.
- **More signals did not help**: exact vowels (E or I), rhymes in the lines around, and the length of the match add little once the consonants are known.
- **The draft keeps which line ending it surely rhymes with**, so the text, the highlight and Approve name that one, not just any with the same vowels.
- **Ticks start where the certainty is.** Otherwise approving the ticked ones would approve luck.
- **Every approval leaves the rest in the list.** Most drafts now start unticked, so dropping the unticked ones would lose hundreds.

## Measured

The finished finder ran on 70 battles (27,301 lines) as they are, and ten times with each speaker's lines shuffled so that lines from the same place are at least 50 apart.

| | Real order | Shuffled (luck) | Certain |
| --- | --- | --- | --- |
| Drafts called certain | 3,334 of 24,496 | 120 | **96.4%** (95.9 to 96.8 when the battles are resampled) |

A limit of 2.5 gives 95.5%, 2.3 gives 94.2%. The weights, tested on battles left out of the fit, kept 97% of 2,000 pairs. In Loonie vs Mhot 92 of 571 drafts are certain.

## Risks / Trade-offs

- Many real rhymes say "may rhyme with" → they are still listed, and can be approved one by one.
- Lyrics unlike those measured can do worse → the cut-off leaves a margin above 95%.
- The measure tells rhyme from luck. It cannot tell that a word is said unlike it is spelled; the Multi Sounds page is for that.
