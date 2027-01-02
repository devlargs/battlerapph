## REMOVED Requirements

### Requirement: Views of the review
**Reason**: The One by one view is not wanted.
**Migration**: See "Lines in the review".

## ADDED Requirements

### Requirement: Lines in the review
The review SHALL list each line once, with all its drafts highlighted in its text, and below it each draft's checkbox, syllables, sounds, rhyme, and Approve and Edit buttons. A line with several drafts SHALL also have a checkbox for all of them.

#### Scenario: Line with four multis
- **WHEN** line 128 has four drafts
- **THEN** its text is listed once with the four multis highlighted, and each can be unticked, edited or approved alone

#### Scenario: Whole line
- **WHEN** an admin unticks the line's own checkbox
- **THEN** all drafts of that line are left out, and ticking it again takes them all

### Requirement: Approving one multi
The Approve button of a draft SHALL approve that draft and the drafts it rhymes with, ticked or not, as one edit that can be undone. They SHALL be saved without closing the review and SHALL leave the list; the others SHALL stay with their ticks and corrections. Pointing at the button SHALL highlight what it approves. The review SHALL show whether the verses are saved, and SHALL close when no draft is left.

#### Scenario: Rhyme over two lines
- **WHEN** an admin presses Approve on a draft of line 127 that may rhyme with line 128
- **THEN** both multis are saved and gone from the list, and the other drafts of lines 127 and 128 are still there

#### Scenario: Rhyming with an approved multi
- **WHEN** a draft of line 129 rhymes with the multi just approved on line 128
- **THEN** it stays in the list, still says that it rhymes with line 128, and can be approved alone

#### Scenario: Save refused
- **WHEN** the save is refused
- **THEN** the review shows the reason, and the multis stay in the editor as unsaved changes

#### Scenario: Last one
- **WHEN** an admin approves the last draft
- **THEN** the review closes and the "Review multis" button is gone
