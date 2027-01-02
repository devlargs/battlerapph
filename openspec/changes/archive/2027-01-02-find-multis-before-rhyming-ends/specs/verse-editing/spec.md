# Spec Delta

## ADDED Requirements

### Requirement: Possible multis before a rhyming end
Where two shown lines in a row by one speaker in one round match on their last three syllables or more, the syllables before that SHALL be compared too. At least three in a row that match, hold two distinct sounds and start at most two syllables apart, counted from the start of each line, SHALL be drafted as a possible multi. It MAY start or stop inside a word. It SHALL start unticked and SHALL NOT take syllables from another draft.

#### Scenario: Rhyme at the start of two lines
- **WHEN** "Palupitan na ng bara" is followed by "Kahit paborito ka ng masa"
- **THEN** "Pa-lu-pi" and "pa-bo-ri" are possible multis, and neither is saved unless the admin ticks it

#### Scenario: Ends do not rhyme
- **WHEN** two lines match on three syllables at the start and not at the end
- **THEN** there is no possible multi

#### Scenario: Same words
- **WHEN** two lines that rhyme at the end start with exactly the same words
- **THEN** those words are no possible multi

### Requirement: Possible multis that share syllables
Possible multis on one line that share a syllable SHALL be joined into one. Each syllable SHALL have the colour of the syllables it rhymes with in the other lines, and the review SHALL name all those lines.

#### Scenario: One line between two that it rhymes with
- **WHEN** "Kahit paborito ka ng masa" stands between "Palupitan na ng bara" and "tanga di na to kagaya"
- **THEN** it has the possible multi "Ka-hit-pa-bo-ri", with the colours of "Pa-lu-pi" on its last three syllables and of "nga-di-na" on its first three

#### Scenario: Next to a saved multi
- **WHEN** a new line has a possible multi that rhymes with part of a saved multi
- **THEN** it takes the colours of that part

## MODIFIED Requirements

### Requirement: Reviewing drafts
The review SHALL list the drafts in transcript order with the line's number and text, the coloured syllables, their sounds, and the line each rhymes with. All SHALL start ticked except possible multis. The admin SHALL be able to untick a draft and to correct it in the multi form. Colours SHALL be worked out again after a change.

#### Scenario: Correcting a draft
- **WHEN** an admin changes a draft's sounds from A-E-O-A-O to E-O-E-O and its syllables to match
- **THEN** the draft shows the new syllables and sounds, with the colours of what it now rhymes with

#### Scenario: Partner unticked
- **WHEN** an admin unticks one of two drafts that rhyme only with each other
- **THEN** the other stays ticked and can still be approved

### Requirement: Which lines make a draft
A draft other than a possible multi SHALL be a part of a line, at its start, middle or end, that matches another part of the same line or a part of another line by the same speaker in the same round, at most two shown lines away. Both parts SHALL end at the end of a word and SHALL NOT overlap. Syllables are compared by sound, from the last one back, where E and I count as the same sound and so do O and U. An unknown sound SHALL end the match. Hidden lines and judging SHALL be left out.

#### Scenario: Every other line
- **WHEN** lines 1 and 3 of a speaker end in the same four sounds and line 2 does not
- **THEN** lines 1 and 3 get drafts

#### Scenario: Two syllables
- **WHEN** two lines share no more than two sounds in a row
- **THEN** neither gets a draft

#### Scenario: Another speaker
- **WHEN** two lines in a row by different speakers end in the same sounds
- **THEN** neither gets a draft

#### Scenario: Same words repeated
- **WHEN** two parts are exactly the same words and the match does not go beyond them
- **THEN** neither gets a draft

#### Scenario: Several multis in one line
- **WHEN** a line reads "ifliflex mabuti, until best pa huli, maging threat sa Loonie."
- **THEN** it gets three drafts, ending in "mabuti", "huli" and "Loonie"

#### Scenario: Middle of a line with the end of the next
- **WHEN** a line has "daw tong Keelan," before a comma and the next line ends in "pa kuntian"
- **THEN** both get drafts

### Requirement: How long a match must be
This does not cover possible multis. Where both parts end a phrase, which is the end of the line, punctuation, or the end of a saved multi, at least three syllables SHALL match. Anywhere else at least five SHALL match, with all three distinct sounds among them. Where matches overlap, those at phrase ends SHALL come first, then the longest.

#### Scenario: Start of two lines
- **WHEN** two lines in a row start with five matching syllables that hold all three sounds, with no punctuation after them
- **THEN** both starts get drafts

#### Scenario: Short match inside a phrase
- **WHEN** two lines that do not rhyme at the end share four sounds in a row in the middle of a phrase
- **THEN** neither gets a draft there
