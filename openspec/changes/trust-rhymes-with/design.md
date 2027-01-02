# Design

## Context

There are only three distinct vowel sounds, so many matches are luck. How many can be measured without judging each one: lines at least 50 apart by the same speaker do not rhyme with each other on purpose, so their matches show how often luck makes one. If a kind of match is found 100 times in neighbouring lines and luck explains 4, it is 96% certain.

## Goals / Non-Goals

- Goal: "rhymes with" is true at least 95 times in 100, also on battles that were not used to choose the rule.
- Non-goal: marking every real rhyme. Those that cannot be told from luck stay "may rhyme with".

## Decisions

- **Only line endings can be certain.** Of matches at the end of a phrase or inside a line 50 to 90% are luck, and none of the signals below brought a useful number of them to 95%.
- **A score of five signals**, each counted over the syllables that match and are not the same word: closed syllables that end in the same kind of consonant (1.3 each), open ones (0.2), equal first consonants (0.35), an equal last consonant of the line (1.1), and minus 0.1 per syllable the lines differ in length, up to 6. At least three syllables must be different words, so a repeated phrase does not count. The weights come from a logistic regression of neighbouring against distant pairs.
- **More signals did not help**: exact vowels (E or I), rhymes in the lines around, and the length of the match add nothing once the consonants are known.
- **The draft keeps which line ending it surely rhymes with**, so the text, the highlight and Approve name that one, not just any with the same vowels.
- **Ticks start where the certainty is.** Otherwise approving the ticked ones would approve luck.
- **Every approval leaves the rest in the list.** Most drafts now start unticked, so dropping the unticked ones would lose hundreds.

## Risks / Trade-offs

- Many real rhymes say "may rhyme with" → they are still listed, and can be approved one by one.
- Lyrics unlike those measured can do worse → the cut-off leaves a margin above 95%.
- The measure tells rhyme from luck. It cannot tell that a word is said unlike it is spelled; the Multi Sounds page is for that.
