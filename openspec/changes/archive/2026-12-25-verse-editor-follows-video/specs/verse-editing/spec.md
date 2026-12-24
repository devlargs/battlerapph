## ADDED Requirements

### Requirement: Selected line follows the video
While the battle video plays, the editor SHALL highlight and tick the line being said, meaning the line with the latest time that is not after the video's, and SHALL scroll it into view. Pausing SHALL leave the last line ticked. Following SHALL NOT change any line, create an undo step or count as an unsaved edit.

#### Scenario: Next line starts
- **WHEN** the video plays past 1:55 and the lines at 1:54 and 1:55 follow each other
- **THEN** the highlight and tick move from the 1:54 line to the 1:55 line

#### Scenario: Playing from a line
- **WHEN** an admin clicks the play button of a line further down
- **THEN** that line becomes the highlighted and ticked one

#### Scenario: Before the first line
- **WHEN** the video plays and the first line's time is not reached yet
- **THEN** no line is ticked by the video

### Requirement: Following never overrides the admin
Lines the admin selected SHALL stay selected while the video plays, until the selection is cleared or playback is started with at most one line selected. The selection SHALL NOT move while the admin is using the selected-lines bar, dragging or filling in the verse group form. The list SHALL NOT scroll by itself while the admin is typing in a line or the search, or after they scrolled the playing line out of view, until playback is started again.

#### Scenario: Several lines selected
- **WHEN** an admin selects three lines while the video plays
- **THEN** those three lines stay selected as the video goes on

#### Scenario: Own tick while playing
- **WHEN** the video has ticked a line and the admin ticks another one while it plays
- **THEN** only the admin's line is selected, and it stays selected

#### Scenario: Setting the speaker of the line being said
- **WHEN** an admin opens Set speaker for the ticked line and the next line starts before they choose
- **THEN** the choice applies to the line that was ticked, and following continues afterwards

#### Scenario: Typing while the video plays
- **WHEN** an admin is typing in a line and the video moves on
- **THEN** the list does not scroll and the text field keeps focus

### Requirement: Selected-lines bar can repeat a choice
"Set speaker" and "Set round" SHALL return to empty after a choice is applied.

#### Scenario: Same speaker for the next line
- **WHEN** an admin sets a speaker for one line, then picks the same speaker for the next
- **THEN** both lines have that speaker
