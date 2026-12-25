# verse-editing Specification

## Purpose
Defines how admins transcribe battle lyrics as timed lines, group them into explained verses, tag rhymes, record references, and publish the result.

## Requirements

### Requirement: Verses list
The Verses page SHALL list battles with search by name or YouTube id, a verse-completeness filter, sorting by battle, status or update time, and a status of Empty, In Progress or Published. Each battle SHALL have exactly one action for editing its verses, "Edit verses", which opens the editor page; there SHALL be no second editor for the same verses.

#### Scenario: Status shown
- **WHEN** a battle has lines but is not published
- **THEN** its status reads In Progress

#### Scenario: One way to edit verses
- **WHEN** an admin clicks "Edit verses" on a battle in the Verses list
- **THEN** the editor page for that battle opens

### Requirement: Publishing
Admins SHALL be able to publish a battle that has lines (status Published) and unpublish it (status In Progress), each after confirmation. Saving lines SHALL set the status to In Progress, or Empty when there are no lines.

#### Scenario: Publishing
- **WHEN** an admin publishes a battle and confirms
- **THEN** its status becomes Published

#### Scenario: Saving lines
- **WHEN** lines are saved for a battle
- **THEN** its status becomes In Progress

### Requirement: Marking verses complete
Admins SHALL be able to mark a battle's verses complete or incomplete after confirmation.

#### Scenario: Mark complete
- **WHEN** an admin marks a battle's verses complete and confirms
- **THEN** the battle is listed as complete

### Requirement: Line rules
Every line SHALL have a unique id, a speaker and text (both trimmed); otherwise saving fails with a message such as "Verse line IDs must be unique" or "Every line needs a speaker and text before saving." Each line keeps a stable identifier across edits.

#### Scenario: Line without speaker
- **WHEN** an admin saves a line with no speaker
- **THEN** nothing is saved and an error is shown

### Requirement: Verse group rules
Each verse group SHALL have a unique id, a speaker and a start and end line where start ≤ end and every line in between exists; otherwise saving fails with a message naming the problem.

#### Scenario: Group over a missing line
- **WHEN** a verse group's range covers a line id that does not exist
- **THEN** saving fails with a message naming the missing line

### Requirement: Rhyme tag rules
Each rhyme tag SHALL have a unique id, an existing line and at least one syllable, each with a word, a colour (red, blue, green, purple, cyan, orange or pink) and a position inside the line whose text matches the word ignoring case.

#### Scenario: Syllable out of place
- **WHEN** a syllable's position does not cover its word in the line
- **THEN** saving fails with an error

### Requirement: Reference rules
Each reference SHALL use an allowed kind for its scope (line, verse group or highlight) and point at targets that exist: a line, a verse group, an emcee, league, battle or event, a line in another battle, or an external label and URL.

#### Scenario: Line reference without a target line
- **WHEN** a line reference names a target battle but no target line
- **THEN** saving fails with "Line references need both a target battle and target line before saving."

### Requirement: Saving is all-or-nothing
Saving lines with their groups, rhyme tags and references SHALL replace them together in one step; a part left out SHALL stay unchanged and an empty list SHALL clear it. A save SHALL carry the verses version it was based on, and SHALL be rejected without changing anything when the battle's verses were saved since then, with the message "These verses were changed somewhere else since you opened them. Reload to get the latest version."

#### Scenario: Rhyme tags omitted
- **WHEN** lines are saved without sending rhyme tags
- **THEN** the battle's rhyme tags stay as they were

#### Scenario: Stale save rejected
- **WHEN** an admin saves verses based on a version that another save has since replaced
- **THEN** nothing is saved and the "changed somewhere else" message is shown

#### Scenario: Consecutive saves from the same editor
- **WHEN** an admin saves in the editor and then edits and saves again without leaving
- **THEN** both saves succeed

### Requirement: Lyrics search follows saves
Saved lines that are not hidden SHALL become searchable in verse search immediately. A line saved as hidden SHALL stop being found immediately.

#### Scenario: New line searchable
- **WHEN** a line containing a new word is saved
- **THEN** verse search for that word finds the line

#### Scenario: Hidden line not found
- **WHEN** the only line containing a word is hidden and saved
- **THEN** verse search for that word finds nothing

### Requirement: Line editor
The editor page SHALL offer adding lines (an Add line button that appends a line at the end, and Ctrl+Enter that inserts one below the current line), deleting empty lines with Backspace (keeping the last line), pasting several lines at once, undo/redo up to 200 steps, search, a video player, speaker and round managers (Intro, rounds 1–5, Judging and Results by default), and verse groups over consecutive selected lines. Unsaved edits SHALL survive leaving the page until reload.

#### Scenario: Pasting several lines
- **WHEN** an admin pastes three lines of text
- **THEN** three lines are created

### Requirement: Editor never restores outdated edits
Unsaved edits kept from an earlier visit SHALL be restored only while the battle's saved verses have not changed since those edits began; otherwise reopening the editor SHALL discard them and show the saved version. Opening the editor without editing SHALL keep nothing.

#### Scenario: Unsaved edits restored
- **WHEN** an admin edits lines, leaves the editor without saving, and comes back with no other save in between
- **THEN** the unsaved edits are shown

#### Scenario: Outside change wins over unsaved edits
- **WHEN** an admin edits lines, leaves without saving, the battle's verses are saved elsewhere, and the admin reopens the editor
- **THEN** the editor shows the newly saved verses

#### Scenario: Opening without editing keeps nothing
- **WHEN** an admin opens the editor and leaves without editing, then the verses are saved elsewhere
- **THEN** reopening the editor shows the newly saved verses

### Requirement: Editor works with no lines
The editor page SHALL open for a battle with no lines, and SHALL stay open with an empty list when every line is deleted, so such a battle can be started or saved empty.

#### Scenario: Starting a battle with no lines
- **WHEN** an admin opens the editor for a battle with no lines and clicks Add line
- **THEN** one empty line appears, ready for text

#### Scenario: Deleting every line
- **WHEN** an admin selects every line and deletes them
- **THEN** the editor stays open with an empty list and can still be saved

### Requirement: Named battle sections
The verse editor SHALL offer the sections Intro, Judging and Results wherever a line's or verse group's round is chosen, listed in running order: Intro, the numbered rounds, Judging, Results. Sections SHALL be shown by name and numbered rounds as "R" and the number.

#### Scenario: Host introduction
- **WHEN** an admin sets the round of the host's opening lines to Intro and saves
- **THEN** reopening the editor shows those lines as Intro

#### Scenario: Running order
- **WHEN** an admin opens a round list of a battle using rounds 1 to 3, with rounds 4 and 5 removed
- **THEN** it reads Intro, R1, R2, R3, Judging, Results

#### Scenario: Verse group in a section
- **WHEN** an admin creates a verse group from lines in Intro
- **THEN** the form's round is preset to Intro

### Requirement: Adding and removing rounds
The round manager SHALL add a round from a number between 1 and 99 or from a section name in any letter case, and SHALL refuse anything else and any round already listed, with a message. A round or section used by a line or verse group SHALL NOT be removable.

#### Scenario: Section added back by name
- **WHEN** an admin has removed Judging and adds "judging"
- **THEN** Judging is listed again between the last round and Results

#### Scenario: Unknown name
- **WHEN** an admin adds "Halftime"
- **THEN** nothing is added and a message says what can be entered

#### Scenario: Section in use
- **WHEN** a line is set to Intro
- **THEN** Intro cannot be removed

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

### Requirement: Selecting lines by dragging
Pressing the mouse on a line (its text, number, checkbox or empty space) or below the last line and dragging onto another line SHALL select every line from the first to the one under the pointer, in both directions. The drag SHALL replace the current selection, or add to it when started with Shift. It SHALL NOT change any line or open the highlight reference form.

#### Scenario: Dragging down from a line's text
- **WHEN** an admin presses in the text of line 3 and drags down to line 6
- **THEN** lines 3 to 6 are selected and no text stays highlighted

#### Scenario: Dragging back
- **WHEN** an admin drags from line 3 to line 8 and back to line 5 before letting go
- **THEN** lines 3 to 5 are selected

#### Scenario: Highlighting words
- **WHEN** an admin drags over words without leaving the line
- **THEN** the words are highlighted and the highlight reference form opens, as before

### Requirement: Drag selection scrolls the list
While a line drag is held near or past the top or bottom of the list, the list SHALL scroll that way and the selection SHALL grow with it. Scrolling with the wheel while the mouse is held on a line SHALL extend the selection the same way.

#### Scenario: Past the bottom of the list
- **WHEN** an admin keeps dragging at the bottom edge of the list
- **THEN** the list scrolls down and the lines that appear are selected too, with the first ones still selected

#### Scenario: Wheel during a drag
- **WHEN** an admin holds the mouse on a line and scrolls down with the wheel
- **THEN** every line from that one to the one now under the pointer is selected

### Requirement: Collapsing a speaker's lines
Where two or more lines in a row have the same speaker, the editor SHALL offer an arrow on the first one that collapses them into a single row and expands them again. The collapsed row SHALL show the first and last line number, the time range, the speaker, the round ("Mixed" when they differ), the number of lines and the start of the first line. Lines without a speaker SHALL NOT be collapsible. Collapsing SHALL NOT change any line, create an undo step or count as an unsaved edit.

#### Scenario: Host introduction collapsed
- **WHEN** lines 1 to 19 are all by Anygma and an admin clicks the arrow on line 1
- **THEN** one row for lines 1 to 19 is shown, followed directly by line 20

#### Scenario: Expanding
- **WHEN** an admin clicks the arrow of a collapsed row
- **THEN** all of its lines are shown again, unchanged

#### Scenario: Single line
- **WHEN** the lines before and after a line have other speakers
- **THEN** that line has no arrow

### Requirement: Selecting a collapsed speaker
Ticking or clicking a collapsed row SHALL select all of its lines, or deselect them when all are selected. A drag or Shift+click range that includes a collapsed row SHALL include all of its lines. When only some of its lines are selected, the row SHALL say how many.

#### Scenario: Setting the round of a whole run
- **WHEN** an admin ticks a collapsed row of 19 lines and sets the round to Intro
- **THEN** all 19 lines are in Intro and the row stays collapsed

### Requirement: Collapsing never hides work
A collapsed run SHALL expand when the admin goes to one of its lines through search, a verse group or the keyboard, and when an edit adds lines to it, removes lines from it or splits it. While the video plays a line inside a collapsed run, the run SHALL stay collapsed and its row SHALL be highlighted and scrolled into view.

#### Scenario: Search match inside a collapsed run
- **WHEN** the current search match is a hidden line
- **THEN** its run expands and the line is scrolled into view

#### Scenario: Line added to a collapsed run
- **WHEN** the last lines are collapsed and an admin clicks Add line
- **THEN** the run expands and the new line is shown

#### Scenario: Video plays a hidden line
- **WHEN** the video reaches a line inside a collapsed run
- **THEN** the collapsed row is highlighted and stays collapsed

### Requirement: Default syllable colours
When a rhyme phrase is split into syllables in the editor, each syllable SHALL start with the palette colour at its own position, in the order the colours are shown (red, blue, green, purple, cyan, orange, pink), starting again from the first colour after the last. The admin SHALL be able to change each syllable's colour before saving, and tags that are already saved SHALL keep their colours.

#### Scenario: Four syllables
- **WHEN** an admin splits "fresh-at-jui-cy" on a line that contains it
- **THEN** FRESH starts red, AT blue, JUI green and CY purple

#### Scenario: More syllables than colours
- **WHEN** a phrase is split into eight syllables
- **THEN** the seventh starts pink and the eighth starts red

#### Scenario: Colour changed by hand
- **WHEN** an admin picks another colour for one syllable
- **THEN** only that syllable changes colour

### Requirement: Hiding lines
Admins SHALL be able to hide a line and show it again from its row, and do the same for every selected line from the selected-lines bar. The bar SHALL offer Hide while any selected line is shown, and Show when all of them are hidden. Each use SHALL be one undo step and SHALL take effect on the site when the lines are saved. New lines SHALL start shown.

#### Scenario: Several lines at once
- **WHEN** an admin selects five lines of which two are hidden and clicks Hide
- **THEN** all five are hidden, and the bar offers Show

#### Scenario: Undo
- **WHEN** an admin hides three selected lines and presses Ctrl+Z
- **THEN** the three lines are shown again

### Requirement: Hidden lines are kept
A hidden line SHALL stay stored and stay in the editor in its place, dimmed, labelled "Hidden" and editable like any other. It SHALL keep its identifier, speaker, round, time, rhyme tags, references, annotations and verse group.

#### Scenario: Hiding a line
- **WHEN** an admin hides the line "🎵 Music 🎵" and saves
- **THEN** reopening the editor shows that line in its place, labelled "Hidden"

#### Scenario: Showing it again
- **WHEN** an admin shows a hidden line and saves
- **THEN** the line is back on the site with its rhyme tags, references and annotations

#### Scenario: Collapsed speaker
- **WHEN** a collapsed row contains two hidden lines
- **THEN** the row says that two are hidden

### Requirement: Filtering the Verses list by status
The Verses page SHALL offer three switches in its "Advanced filters" panel: Empty, In Progress and Published. With one or more on, the list SHALL show only battles whose status is any of those turned on; with none on, it SHALL show every status. The status switches SHALL apply together with the search and the All/Complete/Incomplete filter, and "Clear Filters" SHALL turn them off.

#### Scenario: One status
- **WHEN** an admin turns on "Empty" in the Advanced filters panel
- **THEN** only battles with status Empty are listed, from page 1, and the button shows the number 1

#### Scenario: Several statuses
- **WHEN** an admin turns on "Empty" and "In Progress"
- **THEN** battles with either status are listed and no Published battle is

#### Scenario: Together with completeness
- **WHEN** an admin picks "Incomplete" and turns on "Published"
- **THEN** only published battles whose verses are marked incomplete are listed

#### Scenario: Status changes while filtered
- **WHEN** an admin viewing only In Progress battles publishes one
- **THEN** the list is fetched again and the battle leaves it

#### Scenario: Clearing
- **WHEN** an admin clicks "Clear Filters" with status switches on
- **THEN** every status switch turns off and battles of every status are listed
