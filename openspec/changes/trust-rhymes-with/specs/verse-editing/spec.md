## ADDED Requirements

### Requirement: Certain rhymes
The review SHALL say "rhymes with" only when a draft ends its line and matches the end of another line so well that at least 95% of such matches are no coincidence, measured against lines that are far apart. It SHALL then name that line. Every other match SHALL say "may rhyme with". Words that are the same in both lines SHALL NOT count towards it.

#### Scenario: Same vowels and consonants
- **WHEN** one line ends in "daw tong Keelan" and the next in "pa kuntian"
- **THEN** both say that they rhyme with the other

#### Scenario: Same vowels only
- **WHEN** two lines end in the same three vowels but in different consonants
- **THEN** both say "may rhyme with"

#### Scenario: Inside a line
- **WHEN** a draft does not end its line
- **THEN** it says "may rhyme with", however long the match is

#### Scenario: Rhyme edited away
- **WHEN** an admin changes the sounds of a draft so that it no longer matches
- **THEN** neither draft says that it rhymes with the other

### Requirement: Approving all certain rhymes
The review SHALL have a button that approves every ticked draft that says "rhymes with", naming their number. They SHALL be one edit that can be undone and SHALL be saved at once. The other drafts SHALL stay in the review.

#### Scenario: Two certain and three uncertain
- **WHEN** an admin presses Approve all "rhymes with" (2)
- **THEN** two multis are saved and the three that may rhyme are still listed

#### Scenario: One unticked first
- **WHEN** an admin unticks one of the two and presses the button
- **THEN** only the other is saved

## MODIFIED Requirements

### Requirement: Reviewing drafts
The review SHALL list the drafts in transcript order with the line's number and text, the coloured syllables, their sounds, and the line each rhymes with. Those that say "rhymes with" SHALL start ticked, and the others unticked. The admin SHALL be able to untick a draft and to correct it in the multi form. Colours SHALL be worked out again after a change.

#### Scenario: Correcting a draft
- **WHEN** an admin changes a draft's sounds from A-E-O-A-O to E-O-E-O and its syllables to match
- **THEN** the draft shows the new syllables and sounds, with the colours of what it now rhymes with

#### Scenario: Partner unticked
- **WHEN** an admin unticks one of two drafts that rhyme only with each other
- **THEN** the other stays ticked and can still be approved

### Requirement: Approving drafts
When a draft that may rhyme is ticked, the review SHALL offer to approve all ticked drafts, naming their number. Approving SHALL add them as one edit that can be undone and save the verses at once; the rest SHALL stay in the review. The review SHALL also offer to discard all drafts. Discarded drafts SHALL NOT return in this visit until their line changes or the admin uses Find multis; they SHALL NOT keep other parts of the line from being drafted. Closing the review SHALL keep the drafts.

#### Scenario: Approving some
- **WHEN** an admin unticks one of three drafts and approves
- **THEN** two multis are saved and the third stays in the review, unticked

#### Scenario: Discarding
- **WHEN** an admin discards the drafts
- **THEN** no multi is added and the "Review multis" button is gone

#### Scenario: Closing
- **WHEN** an admin closes the review without choosing
- **THEN** the "Review multis" button still shows the drafts

#### Scenario: Save refused
- **WHEN** the save after approving is refused because the verses were changed somewhere else
- **THEN** the multis stay in the editor as unsaved changes and the message is shown
