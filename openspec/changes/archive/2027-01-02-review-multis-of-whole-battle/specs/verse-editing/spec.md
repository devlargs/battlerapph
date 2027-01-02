# Spec Delta

## ADDED Requirements

### Requirement: Drafts cover the whole battle
The editor SHALL look for multis in all shown lines when it opens and after each successful save, automatic or manual, whenever the lines were transcribed, and keep them as drafts. Saving the lyrics SHALL NOT wait for a draft to be reviewed.

#### Scenario: Transcribed over several visits
- **WHEN** an admin transcribed lines 1 to 364 in an earlier visit, adds the rest today and clicks "Review multis"
- **THEN** the review starts with the drafts of the first lines of the battle

#### Scenario: Two new lines that rhyme
- **WHEN** an admin adds two lines in a row by one speaker ending in "daw tong Keelan" and "pa kuntian", and they are saved
- **THEN** both endings are drafts and the lyrics are saved

#### Scenario: Opening a battle
- **WHEN** an admin opens a battle whose lyrics have multis that are not tagged
- **THEN** the "Review multis" button shows their number before anything is edited, and no window opens

#### Scenario: Nothing found
- **WHEN** a save finds no multi
- **THEN** saving works as it did without drafts

## MODIFIED Requirements

### Requirement: Drafts are never saved unapproved
A draft SHALL be kept only in the open editor. It SHALL NOT be stored, marked on the line or shown on the website until an admin approves it.

#### Scenario: Automatic save with drafts waiting
- **WHEN** drafts are waiting and the verses are saved automatically
- **THEN** the battle's rhyme tags hold no draft

#### Scenario: Leaving without a review
- **WHEN** an admin leaves the editor with drafts waiting
- **THEN** the lyrics are saved, no draft is, and the drafts are made again when the editor is next opened

### Requirement: Opening the review
While drafts are waiting, the editor SHALL show a "Review multis" button with their number. The review SHALL list the waiting drafts of the whole battle, from its first line. A save with the Save button SHALL open it when a line changed in this visit has a draft. An automatic save SHALL only update the number.

#### Scenario: Save button
- **WHEN** an admin clicks Save and three drafts are waiting afterwards, one of them on a changed line
- **THEN** the lyrics are saved and the review opens with the three drafts

#### Scenario: Automatic save
- **WHEN** an automatic save finds three drafts while the admin is typing
- **THEN** the button reads "Review multis (3)" and no window opens

#### Scenario: Save after an unrelated edit
- **WHEN** an admin changes a line that gets no draft and clicks Save while drafts wait on other lines
- **THEN** the lyrics are saved and no window opens

### Requirement: Find multis
The editor SHALL have a Find multis button that drafts multis for the selected lines, or for all shown lines when none is selected, whether or not they changed, and opens the review. With a selection the review SHALL have only the drafts of those lines, and the others SHALL keep waiting. When it finds none, it SHALL say so.

#### Scenario: Battle transcribed earlier
- **WHEN** an admin opens a battle with lyrics and no multis and clicks Find multis with nothing selected
- **THEN** the review opens with drafts from the whole battle

#### Scenario: Selected lines
- **WHEN** an admin selects four lines and clicks Find multis
- **THEN** the review has only the drafts of those four lines, and approving or discarding them leaves the others waiting

#### Scenario: None found
- **WHEN** no multi is found
- **THEN** a message says that no new multis were found

### Requirement: Approving drafts
The review SHALL offer to approve the ticked drafts, naming their number, and to discard all of them. Approving SHALL add the ticked multis as one edit that can be undone and save the verses at once. Drafts left out or discarded SHALL NOT return in this visit until their line changes or the admin uses Find multis; they SHALL NOT keep other parts of the line from being drafted. Closing the review SHALL keep the drafts.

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

## REMOVED Requirements

### Requirement: Draft multis after a save
**Reason**: it left out lines transcribed in an earlier visit, so a finished transcription could not be reviewed as a whole.
**Migration**: replaced by "Drafts cover the whole battle".
