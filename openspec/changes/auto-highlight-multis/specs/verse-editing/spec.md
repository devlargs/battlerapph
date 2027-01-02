# Spec Delta

## ADDED Requirements

### Requirement: Draft multis after a save
After each successful save, automatic or manual, the editor SHALL look for multis that involve a line added in this visit, or whose text, speaker or round changed in it, and keep them as drafts. Saving the lyrics SHALL NOT wait for a draft to be reviewed.

#### Scenario: Two new lines that rhyme
- **WHEN** an admin adds two lines in a row by one speaker ending in "daw tong Keelan" and "pa kuntian", and they are saved
- **THEN** both endings are drafts and the lyrics are saved

#### Scenario: Old lines are left alone
- **WHEN** an admin changes one line of a battle saved earlier
- **THEN** only multis that involve that line are drafted

#### Scenario: Nothing found
- **WHEN** a save finds no multi
- **THEN** saving works as it did without drafts

### Requirement: Drafts are never saved unapproved
A draft SHALL be kept only in the open editor. It SHALL NOT be stored, marked on the line or shown on the website until an admin approves it.

#### Scenario: Automatic save with drafts waiting
- **WHEN** drafts are waiting and the verses are saved automatically
- **THEN** the battle's rhyme tags hold no draft

#### Scenario: Leaving without a review
- **WHEN** an admin leaves the editor with drafts waiting
- **THEN** the lyrics are saved, the drafts are gone, and Find multis can make them again

### Requirement: Opening the review
While drafts are waiting, the editor SHALL show a "Review multis" button with their number. A save with the Save button SHALL open the review when drafts are waiting. An automatic save SHALL only update the number.

#### Scenario: Save button
- **WHEN** an admin clicks Save and three drafts are waiting afterwards
- **THEN** the lyrics are saved and the review opens with the three drafts

#### Scenario: Automatic save
- **WHEN** an automatic save finds three drafts while the admin is typing
- **THEN** the button reads "Review multis (3)" and no window opens

### Requirement: Reviewing drafts
The review SHALL list the drafts in transcript order with the line's number and text, the coloured syllables, their sounds, and the line each rhymes with. All SHALL start ticked. The admin SHALL be able to untick a draft and to correct it in the multi form. Colours SHALL be worked out again after a change.

#### Scenario: Correcting a draft
- **WHEN** an admin changes a draft's sounds from A-E-O-A-O to E-O-E-O and its syllables to match
- **THEN** the draft shows the new syllables and sounds, with the colours of what it now rhymes with

#### Scenario: Partner unticked
- **WHEN** an admin unticks one of two drafts that rhyme only with each other
- **THEN** the other stays ticked and can still be approved

### Requirement: Approving drafts
The review SHALL offer to approve the ticked drafts, naming their number, and to discard all of them. Approving SHALL add the ticked multis as one edit that can be undone and save the verses at once. Drafts left out or discarded SHALL NOT return until their line changes or the admin uses Find multis. Closing the review SHALL keep the drafts.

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

### Requirement: Find multis
The editor SHALL have a Find multis button that drafts multis for the selected lines, or for all shown lines when none is selected, whether or not they changed, and opens the review. When it finds none, it SHALL say so.

#### Scenario: Battle transcribed earlier
- **WHEN** an admin opens a battle with lyrics and no multis and clicks Find multis with nothing selected
- **THEN** the review opens with drafts from the whole battle

#### Scenario: Selected lines
- **WHEN** an admin selects four lines and clicks Find multis
- **THEN** only those four lines get drafts

#### Scenario: None found
- **WHEN** no multi is found
- **THEN** a message says that no new multis were found

### Requirement: Which lines make a draft
A draft SHALL be the end of a line that matches the end of another line by the same speaker in the same round, at most two shown lines away, on at least the last three syllables by sound, where E and I count as the same sound and so do O and U. It SHALL cover the longest such match. A syllable with an unknown sound SHALL end the match. Hidden lines and judging SHALL be left out.

#### Scenario: Every other line
- **WHEN** lines 1 and 3 of a speaker end in the same four sounds and line 2 does not
- **THEN** lines 1 and 3 get drafts

#### Scenario: Two syllables
- **WHEN** two lines share only their last two sounds
- **THEN** neither gets a draft

#### Scenario: Another speaker
- **WHEN** two lines in a row by different speakers end in the same sounds
- **THEN** neither gets a draft

#### Scenario: Same words repeated
- **WHEN** two lines end in exactly the same words and the match does not go beyond them
- **THEN** neither gets a draft

### Requirement: Drafts never replace multis
A draft SHALL NOT overlap a multi that is already on the line. A line's existing multi SHALL still count as something to rhyme with, and a draft that matches it SHALL take its colours.

#### Scenario: Next to a tagged line
- **WHEN** line 1 has the multi "daw-tong-kee-lan" and the new line 2 ends in "pa kuntian"
- **THEN** only line 2 gets a draft, in the colours of line 1's last syllables

### Requirement: Editing a saved multi
A line's rhyme window SHALL let the admin edit each of its multis in the multi form, filled in with its syllables, sounds and colours. Saving the form SHALL replace that multi.

#### Scenario: Correcting a sound
- **WHEN** an admin edits a multi and changes one sound
- **THEN** the line has the corrected multi once, and the change can be undone

#### Scenario: Multi without sounds
- **WHEN** an admin edits a multi saved before sounds were kept
- **THEN** the form offers sounds for its syllables and keeps its colours until the admin changes something

### Requirement: Remembering a correction
When the syllables or sounds in the multi form differ from the ones offered, the form SHALL offer to remember the corrected words as multi sound entries and name them with their sounds. It SHALL be off at first. Remembering SHALL add one entry per corrected word, or one for the words a syllable runs across, and SHALL replace an existing entry of the same phrase.

#### Scenario: Two corrected words
- **WHEN** no entry exists, an admin corrects "Blades of Chaos" to blades-of-cha-os, E-O-E-O, turns remembering on and saves
- **THEN** "blades" (E) and "chaos" (cha-os, E-O) become entries, and the next "chaos" is offered as E-O

#### Scenario: Sound bent for one rhyme
- **WHEN** an admin changes a sound and saves without turning remembering on
- **THEN** no entry is added

#### Scenario: Entry cannot be stored
- **WHEN** storing the entry fails
- **THEN** the multi is still added and a message says the correction was not remembered

### Requirement: Multis follow text edits
When a line's text changed, a save from the editor SHALL first place its multis on their syllables again, keeping their sounds and colours. A multi whose syllables are no longer in the line SHALL be removed. A changed line SHALL NOT make the save fail because of its multis.

#### Scenario: Word added in front
- **WHEN** a line ends in the multi "pa-kun-ti-an" and an admin types a word at the start of the line
- **THEN** the verses are saved and the same syllables are still marked

#### Scenario: Multi's words replaced
- **WHEN** an admin replaces "pakuntian" with other words
- **THEN** the verses are saved without that multi

## MODIFIED Requirements

### Requirement: Rhyme tag rules
Each rhyme tag SHALL have a unique id, an existing line and at least one syllable, each with a word, a colour (red, blue, green, purple, cyan, orange or pink) and a position inside the line whose text matches the word ignoring case. A syllable MAY have a sound, which SHALL be A, E, I, O or U.

#### Scenario: Syllable out of place
- **WHEN** a save is sent with a syllable whose position does not cover its word in the line
- **THEN** saving fails with an error

#### Scenario: Tag without sounds
- **WHEN** a battle whose rhyme tags have no sounds is saved
- **THEN** the tags are saved as they were
