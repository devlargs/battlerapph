# Spec Delta

## ADDED Requirements

### Requirement: How long a match must be
Where both parts end a phrase, which is the end of the line, punctuation, or the end of a saved multi, at least three syllables SHALL match. Anywhere else at least five SHALL match, with all three distinct sounds among them. Where matches overlap, those at phrase ends SHALL come first, then the longest.

#### Scenario: Start of two lines
- **WHEN** two lines in a row start with five matching syllables that hold all three sounds, with no punctuation after them
- **THEN** both starts get drafts

#### Scenario: Short match inside a phrase
- **WHEN** two lines share four sounds in a row in the middle of a phrase
- **THEN** neither gets a draft there

### Requirement: Several drafts on one line
A line with several drafts SHALL have a row for each in the review. A draft that rhymes within its own line SHALL name the words it rhymes with. Two ticked drafts SHALL NOT overlap: ticking or correcting one SHALL untick those it overlaps.

#### Scenario: Several drafts on one line
- **WHEN** a line has drafts on "flex mabuti" and "best pa huli"
- **THEN** each has its own row, and the admin can approve one and leave out the other

#### Scenario: Correction over another draft
- **WHEN** an admin extends a draft over the syllables of another ticked draft
- **THEN** the other one is unticked

## MODIFIED Requirements

### Requirement: Approving drafts
The review SHALL offer to approve the ticked drafts, naming their number, and to discard all of them. Approving SHALL add the ticked multis as one edit that can be undone and save the verses at once. Drafts left out or discarded SHALL NOT return until their line changes or the admin uses Find multis; they SHALL NOT keep other parts of the line from being drafted. Closing the review SHALL keep the drafts.

#### Scenario: Approving some
- **WHEN** an admin unticks one of three drafts and approves
- **THEN** two multis are saved and the third is not offered after the next save

#### Scenario: Discarding
- **WHEN** an admin discards the drafts
- **THEN** no multi is added and the "Review multis" button is gone

#### Scenario: Closing
- **WHEN** an admin closes the review without choosing
- **THEN** the "Review multis" button still shows the drafts

#### Scenario: Save refused
- **WHEN** the save after approving is refused because the verses were changed somewhere else
- **THEN** the multis stay in the editor as unsaved changes and the message is shown

### Requirement: Which lines make a draft
A draft SHALL be a part of a line, at its start, middle or end, that matches another part of the same line or a part of another line by the same speaker in the same round, at most two shown lines away. Both parts SHALL end at the end of a word and SHALL NOT overlap. Syllables are compared by sound, from the last one back, where E and I count as the same sound and so do O and U. An unknown sound SHALL end the match. Hidden lines and judging SHALL be left out.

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
