# Spec Delta

## ADDED Requirements

### Requirement: Lyrics and Hidden lyrics tabs
The verse editor SHALL split its lines over two tabs: Lyrics with the shown lines and Hidden lyrics with the hidden ones, each with its number of lines. The editor SHALL open on Lyrics. Line numbers SHALL be the line's position in the whole battle in both tabs.

#### Scenario: Hidden lines out of the way
- **WHEN** an admin opens a battle with 19 lines of which line 1 is hidden
- **THEN** Lyrics is open and lists lines 2 to 19, and the tabs show 18 and 1

#### Scenario: Reviewing hidden lines
- **WHEN** the admin opens Hidden lyrics
- **THEN** only line 1 is listed, still numbered 1

#### Scenario: Nothing hidden
- **WHEN** an admin opens Hidden lyrics of a battle without hidden lines
- **THEN** a message says there are none and how to hide a line

#### Scenario: Adding a line
- **WHEN** Hidden lyrics is open
- **THEN** Add line is not offered

### Requirement: Working in one tab at a time
Search, selecting, dragging and collapsing SHALL cover the open tab's lines only. Switching tabs SHALL clear the search and the selection and SHALL keep each tab's scroll position. It SHALL NOT change any line, create an undo step or count as an unsaved edit.

#### Scenario: Search
- **WHEN** an admin on Lyrics searches for a word found only in a hidden line
- **THEN** there are no matches

#### Scenario: Selecting across a hidden line
- **WHEN** line 3 is hidden and an admin drags from line 2 to line 5 in Lyrics
- **THEN** lines 2, 4 and 5 are selected, and deleting them leaves line 3's lyrics in Hidden lyrics

#### Scenario: Back to Lyrics
- **WHEN** an admin scrolled down in Lyrics opens Hidden lyrics and returns
- **THEN** Lyrics is at the same scroll position with nothing selected

### Requirement: Verse groups and hidden lines
In Lyrics, selected lines with only hidden lines between them SHALL count as consecutive, so a verse group can be created from them. In Hidden lyrics, only lines that follow each other in the whole battle SHALL count. Choosing a verse group in the sidebar SHALL select its lines in the open tab, and SHALL switch tabs when all of its lines are in the other one.

#### Scenario: Group across a hidden line
- **WHEN** line 3 is hidden and an admin selects lines 2 and 4 in Lyrics
- **THEN** Create verse group is available and makes a group for lines 2 to 4

#### Scenario: Group with only hidden lines
- **WHEN** an admin on Lyrics chooses a verse group whose lines are all hidden
- **THEN** Hidden lyrics opens with the group's lines selected

## MODIFIED Requirements

### Requirement: Selected line follows the video
While the battle video plays, the editor SHALL highlight and tick the line being said, meaning the line of the open tab with the latest time that is not after the video's, and SHALL scroll it into view. Pausing SHALL leave the last line ticked. Following SHALL NOT change any line, create an undo step or count as an unsaved edit.

#### Scenario: Next line starts
- **WHEN** the video plays past 1:55 and the lines at 1:54 and 1:55 follow each other
- **THEN** the highlight and tick move from the 1:54 line to the 1:55 line

#### Scenario: Playing from a line
- **WHEN** an admin clicks the play button of a line further down
- **THEN** that line becomes the highlighted and ticked one

#### Scenario: Before the first line
- **WHEN** the video plays and the first line's time is not reached yet
- **THEN** no line is ticked by the video

#### Scenario: Hidden line while on Lyrics
- **WHEN** the Lyrics tab is open and the video reaches the time of a hidden line
- **THEN** the shown line before it stays ticked until the next shown line starts

### Requirement: Collapsing a speaker's lines
Where two or more lines in a row in the open tab have the same speaker, the editor SHALL offer an arrow on the first one that collapses them into a single row and expands them again. The collapsed row SHALL show the first and last line number, the time range, the speaker, the round ("Mixed" when they differ), the number of lines and the start of the first line. Lines without a speaker SHALL NOT be collapsible. Collapsing SHALL NOT change any line, create an undo step or count as an unsaved edit.

#### Scenario: Host introduction collapsed
- **WHEN** lines 1 to 19 are all by Anygma and an admin clicks the arrow on line 1
- **THEN** one row for lines 1 to 19 is shown, followed directly by line 20

#### Scenario: Expanding
- **WHEN** an admin clicks the arrow of a collapsed row
- **THEN** all of its lines are shown again, unchanged

#### Scenario: Single line
- **WHEN** the lines before and after a line have other speakers
- **THEN** that line has no arrow

#### Scenario: Hidden line inside a run
- **WHEN** lines 1 to 5 are by the same speaker, line 3 is hidden, and an admin clicks the arrow on line 1 in Lyrics
- **THEN** one row for lines 1 to 5 is shown, counting 4 lines

### Requirement: Collapsing never hides work
A collapsed run SHALL expand when the admin goes to one of its lines through search, a verse group or the keyboard, and when an edit adds lines to it, removes lines from it or splits it. Hiding or showing a line between its first and last line SHALL leave it collapsed. While the video plays a line inside a collapsed run, the run SHALL stay collapsed and its row SHALL be highlighted and scrolled into view.

#### Scenario: Search match inside a collapsed run
- **WHEN** the current search match is a hidden line
- **THEN** its run expands and the line is scrolled into view

#### Scenario: Line added to a collapsed run
- **WHEN** the last lines are collapsed and an admin clicks Add line
- **THEN** the run expands and the new line is shown

#### Scenario: Video plays a hidden line
- **WHEN** the video reaches a line inside a collapsed run
- **THEN** the collapsed row is highlighted and stays collapsed

### Requirement: Hiding lines
Admins SHALL be able to hide a line and show it again from its row, and do the same for every selected line from the selected-lines bar. The bar SHALL offer Hide in the Lyrics tab and Show in the Hidden lyrics tab. Lines that are hidden or shown SHALL leave the open tab and the selection at once. Each use SHALL be one undo step and SHALL take effect on the site when the lines are saved. New lines SHALL start shown, except those inserted or pasted at a hidden line, which SHALL start hidden.

#### Scenario: Several lines at once
- **WHEN** an admin selects five lines in Lyrics and clicks Hide
- **THEN** all five move to Hidden lyrics and nothing stays selected

#### Scenario: Undo
- **WHEN** an admin hides three selected lines and presses Ctrl+Z
- **THEN** the three lines are back in Lyrics

### Requirement: Hidden lines are kept
A hidden line SHALL stay stored, SHALL be listed in the Hidden lyrics tab and SHALL be editable there like any other line. It SHALL keep its place in the battle, line number, identifier, speaker, round, time, rhyme tags, references, annotations and verse group.

#### Scenario: Hiding a line
- **WHEN** an admin hides the line "🎵 Music 🎵" and saves
- **THEN** reopening the editor shows that line in Hidden lyrics and not in Lyrics

#### Scenario: Showing it again
- **WHEN** an admin shows a hidden line and saves
- **THEN** the line is back in its place in Lyrics and on the site with its rhyme tags, references and annotations

#### Scenario: Collapsed speaker
- **WHEN** an admin selects a collapsed row in Lyrics and clicks Hide
- **THEN** all of its lines move to Hidden lyrics and the row leaves Lyrics
