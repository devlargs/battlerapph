# verse-editing Specification

## Purpose
Defines how admins transcribe battle lyrics as timed lines, group them into explained verses, tag rhymes, record references, and publish the result.

## Requirements

### Requirement: Publishing
Admins SHALL be able to publish a battle that has lines (status Published) and unpublish it (status In Progress), each after confirmation. Saving lines SHALL keep a Published battle Published and set any other battle to In Progress; saving no lines SHALL set the status to Empty. Accepting a verse from feedback SHALL follow the same rule.

#### Scenario: Publishing
- **WHEN** an admin publishes a battle and confirms
- **THEN** its status becomes Published

#### Scenario: Saving lines
- **WHEN** lines are saved for a battle that is Empty or In Progress
- **THEN** its status becomes In Progress

#### Scenario: Editing a published battle
- **WHEN** an admin edits the lines of a Published battle and saves
- **THEN** its status stays Published and the website does not mark its lyrics as a draft

#### Scenario: Removing every line of a published battle
- **WHEN** an admin saves a Published battle with no lines left
- **THEN** its status becomes Empty

#### Scenario: Accepting a verse for a published battle
- **WHEN** an admin accepts a verse from feedback on a Published battle
- **THEN** its status stays Published

### Requirement: Marking verses complete
Admins SHALL be able to mark a battle's verses complete or incomplete in the verse editor, after confirmation. The button SHALL say which of the two it does. Marking SHALL NOT save, drop or block unsaved edits of the verses.

#### Scenario: Mark complete
- **WHEN** an admin clicks "Mark verses complete" in the verse editor and confirms
- **THEN** the battle is listed as complete, and the button says "Mark verses incomplete"

#### Scenario: Cancelling
- **WHEN** an admin clicks "Mark verses complete" and cancels
- **THEN** nothing changes

#### Scenario: Unsaved edits
- **WHEN** an admin with unsaved edits marks the verses complete
- **THEN** the edits are still in the editor and can be saved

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
Each rhyme tag SHALL have a unique id, an existing line and at least one syllable, each with a word, a colour (red, blue, green, purple, cyan, orange or pink) and a position inside the line whose text matches the word ignoring case. A syllable MAY have a sound, which SHALL be A, E, I, O or U.

#### Scenario: Syllable out of place
- **WHEN** a save is sent with a syllable whose position does not cover its word in the line
- **THEN** saving fails with an error

#### Scenario: Tag without sounds
- **WHEN** a battle whose rhyme tags have no sounds is saved
- **THEN** the tags are saved as they were

### Requirement: Reference rules
Each reference SHALL use an allowed kind for its scope (line, verse group or highlight) and point at targets that exist: a line, a verse group, an emcee, league, battle or event, a line in another battle, or an external label and URL. While a reference is not filled in, saving SHALL fail with a message that names its line or verse group, the reference and what is missing, and says how many other references are unfinished.

#### Scenario: Line reference without a target line
- **WHEN** a line reference on line 12 names a target battle but no target line, and the admin saves
- **THEN** nothing is saved and the message names line 12 and says that the target line is missing

#### Scenario: Highlight without an emcee
- **WHEN** an emcee highlight on line 3 has no emcee and the admin saves
- **THEN** the message names line 3 and says that the emcee is missing, and does not mention a target battle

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

### Requirement: Selecting a collapsed speaker
Ticking or clicking a collapsed row SHALL select all of its lines, or deselect them when all are selected. A drag or Shift+click range that includes a collapsed row SHALL include all of its lines. When only some of its lines are selected, the row SHALL say how many.

#### Scenario: Setting the round of a whole run
- **WHEN** an admin ticks a collapsed row of 19 lines and sets the round to Intro
- **THEN** all 19 lines are in Intro and the row stays collapsed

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

### Requirement: Default syllable colours
Syllables of a new multi that rhyme with no other multi SHALL start with palette colours in the order red, blue, green, purple, cyan, orange, pink, leaving out the colours of its rhyming ending and taking the colours not used by multis within 16 lines first. The admin SHALL be able to change each syllable's colour before saving, and tags that are already saved SHALL keep their colours.

#### Scenario: Four syllables
- **WHEN** an admin splits "fresh-at-jui-cy" on a line that contains it and no multi is near
- **THEN** FRESH starts red, AT blue, JUI green and CY purple

#### Scenario: Another rhyme close by
- **WHEN** the line before has a multi in red, blue, green and purple and an admin tags three syllables that do not rhyme with it
- **THEN** they start cyan, orange and pink

#### Scenario: More syllables than colours
- **WHEN** a phrase is split into eight syllables
- **THEN** all seven colours are used and one of them twice

#### Scenario: Colour changed by hand
- **WHEN** an admin picks another colour for one syllable
- **THEN** only that syllable changes colour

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

### Requirement: Selected-lines bar never covers a line
The selected-lines bar SHALL sit in its own strip at the bottom of the editor, below the list of lines, and SHALL NOT overlap any line. The strip SHALL be present in both tabs whether or not lines are selected, and SHALL show a short hint instead of the actions while nothing is selected. Selecting or deselecting lines SHALL NOT change the height or the scroll position of the list at any window width.

#### Scenario: Last line selected
- **WHEN** an admin scrolls to the end of the list and selects the last line
- **THEN** the whole last line is visible above the bar

#### Scenario: Selecting a line at the bottom edge
- **WHEN** an admin selects the lowest line in view
- **THEN** the bar's actions appear and that line stays where it was

#### Scenario: Nothing selected
- **WHEN** no line is selected
- **THEN** the strip shows a hint and none of the actions

### Requirement: Moving lines to judging
The selected-lines bar SHALL offer "Move to judging" in the Lyrics tab of a battle that is not promo while at least one selected line is not in Judging. It SHALL put every selected line in the Judging section as one judge's comment and SHALL leave the lines in the transcript with their text, time, place and tags. The move SHALL be one undo step, SHALL clear the selection, SHALL say which judge the lines went to, and SHALL be stored when the lines are saved.

#### Scenario: First judge
- **WHEN** an admin selects ten Unassigned lines and clicks Move to judging
- **THEN** all ten are in Judging with the speaker "Judge 1", nothing is selected, and a message names Judge 1

#### Scenario: Undo
- **WHEN** an admin moves lines to judging and presses Ctrl+Z
- **THEN** the lines have their earlier rounds and speakers again

#### Scenario: Promo battle
- **WHEN** an admin selects lines of a promo battle
- **THEN** Move to judging is not offered

### Requirement: Speaker of lines moved to judging
Lines moved to judging SHALL get one speaker: the one they already share when that is a name other than "Unassigned", a battler or a placeholder used by other lines, otherwise the next free placeholder "Judge 1", "Judge 2" and so on.

#### Scenario: Next judge
- **WHEN** the admin then selects the following eight lines and clicks Move to judging
- **THEN** those eight have the speaker "Judge 2" and Judge 1's lines are unchanged

#### Scenario: Speaker already set
- **WHEN** all selected lines have the speaker "Loonie", who is not in the battle, and the admin clicks Move to judging
- **THEN** they are in Judging and still have the speaker "Loonie"

### Requirement: Line button plays and pauses
For battles with a video, each line's play button in the editor SHALL be a play/pause toggle. The button of the line being said SHALL pause the video. Every other play button, including the one of the line the video is paused on, SHALL play from that line's time.

#### Scenario: Pausing
- **WHEN** the video is playing the 14:10 line and the admin clicks that line's button
- **THEN** the video pauses and the button shows a play icon

#### Scenario: Resuming
- **WHEN** the video was paused at 14:12 on the 14:10 line and the admin clicks that line's button
- **THEN** the video plays from 14:10 and the button shows a pause icon

#### Scenario: Another line
- **WHEN** the 14:10 line is playing or paused and the admin clicks the button of the 15:02 line
- **THEN** the video plays from 15:02

#### Scenario: Time changed while paused
- **WHEN** the admin changes the time of the paused line and clicks its button
- **THEN** the video plays from the new time

### Requirement: Line button shows the playback
The button of the line being said SHALL show a pause icon while the video plays and a play icon otherwise, however the video was started or paused. Lines with the same time SHALL show the same state. The button's tooltip and accessible label SHALL name what a click does.

#### Scenario: Next line starts
- **WHEN** the video goes from one line to the next
- **THEN** the pause icon moves to the next line and the earlier line shows a play icon

#### Scenario: Paused in the player
- **WHEN** the admin pauses the video in the player itself
- **THEN** the line's button shows a play icon

### Requirement: Speaker colour line
The verse editor SHALL show a coloured line at the left edge of every line that has a speaker, in both tabs. It SHALL run unbroken through consecutive lines by one speaker and SHALL break where the speaker changes. A collapsed row SHALL have it too. The arrow that collapses a speaker's lines SHALL stay.

#### Scenario: Speaker changes
- **WHEN** lines 234 to 238 are by Poison13 and lines 239 to 247 are by Keelan
- **THEN** one line in Poison13's colour runs along 234 to 238, and after a break one in Keelan's colour runs along 239 to 247, with the arrow still on line 239

#### Scenario: Speaker column hidden
- **WHEN** an admin hides the speaker column
- **THEN** the coloured line is still shown

#### Scenario: Line without a speaker
- **WHEN** a line has no speaker
- **THEN** it has no coloured line

### Requirement: One colour per speaker
All lines of one speaker SHALL have the same colour in both tabs. The first six speakers SHALL have different colours, the battle's emcees first; after that colours MAY repeat. Selecting, hovering and searching SHALL NOT change the colour.

#### Scenario: Speaker returns
- **WHEN** Poison13 speaks again later in the battle
- **THEN** those lines have the same colour as the earlier ones

#### Scenario: Speaker edited
- **WHEN** an admin changes the speaker of a line
- **THEN** its colour changes to the new speaker's

### Requirement: Rhyme syllables stay close together
When a rhyme phrase is split into syllables in the editor, the syllables SHALL be placed in the line in the order typed, ignoring case, at the place where the stretch from the first syllable to the last is shortest. When several places are equally short, the first one in the line SHALL be used.

#### Scenario: First syllable also appears earlier in the line
- **WHEN** an admin splits "ng-mun-ti-dyan" on "Pag sinabing Bataan, anong panama ng munti dyan?"
- **THEN** NG is the word "ng" right before "munti", not the end of "sinabing"

#### Scenario: Same word twice
- **WHEN** an admin splits "daw-tong-kee-lan" on "Anim daw yung winning streak at undefeated daw tong Keelan"
- **THEN** DAW is the second "daw", right before "tong"

#### Scenario: Equally close places
- **WHEN** an admin splits "mun-ti" on "munti at munti"
- **THEN** the first "munti" is used

### Requirement: Rhymes shown on the line
The verse editor's list SHALL mark every tagged syllable on the line's own text in that syllable's rhyme colour, without opening the rhyme window. The marks SHALL include rhymes that are not saved yet, and SHALL NOT stop the text from being edited or selected. Where syllables overlap, only the one that starts first SHALL be marked, as on the website.

#### Scenario: Tagged line
- **WHEN** the line "Most wins kalaban mo, ulol hindi to pakuntian" has the rhyme pa-kun-ti-an in blue, green, purple and cyan
- **THEN** "pa", "kun", "ti" and "an" in "pakuntian" are marked in those colours in the list and the rest of the line is not marked

#### Scenario: Rhyme added or deleted
- **WHEN** an admin saves or deletes a rhyme tag in the rhyme window
- **THEN** the marks on that line change right away, before the verses are saved

#### Scenario: Text no longer matches
- **WHEN** an admin edits a line so that a syllable's position no longer covers its word
- **THEN** that syllable is not marked

#### Scenario: Wrapped line
- **WHEN** a line is too long for one row and wraps
- **THEN** each mark stays on its own syllable

### Requirement: Multis tagged by highlighting
The verse editor SHALL have a Highlight multis switch, off at first. While it is on, highlighting text in a line SHALL open a form for a multi instead of the highlight reference form, with the highlighted text split into syllables and one vowel sound (A, E, I, O or U) filled in per syllable. The syllables SHALL be placed inside the highlighted text when it contains them.

#### Scenario: Highlight a multi
- **WHEN** Highlight multis is on and an admin highlights "nong panama ng munti dyan"
- **THEN** the form offers "nong-pa-na-ma-ng-mun-ti-dyan" and a sound for each of the eight syllables

#### Scenario: Letters
- **WHEN** an admin highlights "hev sa Q C"
- **THEN** the form offers "hev-sa-Q-C" with sounds that rhyme with I-A-U-I

#### Scenario: Switch is off
- **WHEN** Highlight multis is off and an admin highlights text
- **THEN** the highlight reference form opens

### Requirement: Multi form
The multi form, also used in a line's rhyme window, SHALL let the admin correct the syllables and the sounds, with or without hyphens between the sounds, and SHALL show the coloured syllables before saving. It SHALL NOT save while a syllable is not in the line or the number of sounds differs from the number of syllables. Saving SHALL replace a multi of that line that it overlaps, and SHALL be one edit that can be undone.

#### Scenario: Sounds do not add up
- **WHEN** an admin enters three sounds for four syllables
- **THEN** the form says so and cannot be saved

#### Scenario: Highlight over a shorter multi
- **WHEN** an admin saves "nong-pa-na-ma-ng-mun-ti-dyan" on a line where "ma-ng-mun-ti-dyan" is tagged
- **THEN** the line has only the longer multi

### Requirement: Rhyming multis share colours
A new multi SHALL be compared with the battle's other multis from the last syllable backwards, by sound, where E and I count as the same sound and so do O and U. When at least the last two syllables rhyme, every syllable of the matching ending SHALL start with the colour of the syllable it rhymes with. A multi saved without sounds SHALL be compared by the sounds of its spelling.

#### Scenario: Same rhyme later on
- **WHEN** "nong-pa-na-ma-ng-mun-ti-dyan" is tagged and an admin tags "tong-la-la-ban-ng-gul-pi-han" (O-A-A-A-A-O-I-A) some lines later
- **THEN** all eight syllables take the colours of the first multi, in order

#### Scenario: Shorter multi
- **WHEN** an admin then tags "daw-tong-kee-lan" as A-O-I-A
- **THEN** its syllables take the colours of "ng", "mun", "ti" and "dyan"

#### Scenario: Multi tagged before sounds existed
- **WHEN** "vet-ng-pu-ssy" was tagged by hand in red, blue, green and purple and an admin tags "ben-ta-pu-ri"
- **THEN** BEN starts red, TA blue, PU green and RI purple

### Requirement: Which multi is matched
When a new multi rhymes with several others, those within 16 lines SHALL be preferred; among them the longest match SHALL be used, then the nearest. Only when none of them rhymes SHALL the rest of the battle be compared. The form SHALL name the line it rhymes with and the number of syllables, or say that it is a new rhyme.

#### Scenario: Longest match wins
- **WHEN** an admin tags A-A-A-O-I-A right after a line with A-O-I-A, and the line before that has O-A-A-A-A-O-I-A
- **THEN** the form names the earlier line, on the last 6 syllables

#### Scenario: Nothing rhymes
- **WHEN** no other multi shares its last two sounds
- **THEN** the form says it is a new rhyme

### Requirement: Colours of long multis
When a new multi has more syllables than there are colours, its last seven syllables SHALL all differ, and the ones before them SHALL repeat a colour: that of a syllable with the same sound when there is one, and never the colour of the syllable right after.

#### Scenario: Eight new syllables
- **WHEN** a multi has eight syllables and rhymes with nothing
- **THEN** its last seven syllables have seven different colours and the first repeats one of them

### Requirement: Clearing the selection
While at least one line is selected, the selected-lines bar SHALL offer a "Deselect all" button, in both the Lyrics and Hidden lyrics tabs. Clicking it, or pressing Escape, SHALL deselect every line. It SHALL NOT change any line, create an undo step or count as an unsaved edit. While the video plays, following it SHALL continue afterwards.

#### Scenario: Several lines selected
- **WHEN** an admin selects three lines and clicks "Deselect all"
- **THEN** no line is selected, the lines are unchanged and the bar shows its hint again

#### Scenario: Nothing selected
- **WHEN** no line is selected
- **THEN** the bar does not offer "Deselect all"

### Requirement: Syllables across words
When the line does not contain all the typed syllables in order unbroken, a syllable SHALL also match across the space or punctuation between words, and SHALL then cover the text from its first letter to its last. When the line does not contain them that way either, no syllables SHALL be offered.

#### Scenario: Words run together
- **WHEN** an admin highlights "iyong stilo" and splits it as "i-yongs-ti-lo"
- **THEN** the syllables are "i", "yong s", "ti" and "lo", with the sounds I-O-I-O, and the multi can be saved

#### Scenario: Unbroken syllable comes first
- **WHEN** an admin splits "tong-stilo" on "tong s tilo, tong stilo"
- **THEN** the syllables are in the second "tong stilo"

#### Scenario: Letters not in the line
- **WHEN** an admin splits "i-yongs-ti-la" on "iyong stilo"
- **THEN** the form says that the line does not have these syllables and cannot be saved

### Requirement: Selection already in judging
When every selected line is in Judging, the selected-lines bar SHALL say "Moved to judging" in place of the "Move to judging" button, whichever control put the lines there. It SHALL then offer "Make one judge" only when giving the lines one speaker, by the rules for lines moved to judging, would change a line's speaker.

#### Scenario: Round set to Judging
- **WHEN** an admin selects lines that all have the speaker "Loonie", who is not in the battle, and sets their round to Judging
- **THEN** the bar says "Moved to judging" and offers neither Move to judging nor Make one judge

#### Scenario: Only some lines in Judging
- **WHEN** an admin selects one line in Judging and one in Round 3
- **THEN** Move to judging is offered

#### Scenario: Splitting a judge
- **WHEN** an admin selects some of Judge 1's lines and clicks Make one judge
- **THEN** those lines have the next free placeholder speaker and Judge 1 keeps the rest

### Requirement: Lines in Judging are marked
In the Lyrics tab of a battle that is not promo, every line in Judging SHALL have a mark named "Moved to judging", and a collapsed row whose lines are all in Judging SHALL say "Moved to judging". The mark SHALL follow the line's round at once, also when the Rounds column is hidden.

#### Scenario: Collapsed judge
- **WHEN** an admin collapses the 36 lines of a judge, all in Judging
- **THEN** the row says "Moved to judging"

#### Scenario: Line taken out of Judging
- **WHEN** an admin changes a marked line's round to Round 3
- **THEN** the line has no mark

### Requirement: Line edits save automatically
The editor SHALL save by itself one second after the admin last changed a line's text, time, speaker or round in its row, and at once when the admin leaves the editor before that second is over. An automatic save SHALL store the same as the Save button: everything in the editor, including other unsaved edits. Other edits SHALL NOT start an automatic save. Saves of one editor SHALL run one after another, and edits made during a save SHALL be kept and saved after it.

#### Scenario: Typing stops
- **WHEN** an admin types in a line and then stops for one second
- **THEN** the verses are saved once, without clicking Save

#### Scenario: Still typing
- **WHEN** an admin keeps typing with less than one second between keys
- **THEN** nothing is saved until they stop

#### Scenario: Typing during a save
- **WHEN** an admin types in a line while a save is running
- **THEN** the typed text stays, and it is saved by a second save that is not refused

#### Scenario: Leaving right after typing
- **WHEN** an admin types in a line, leaves the editor within a second and opens it again
- **THEN** the typed text was saved and is shown

#### Scenario: Deleting lines only
- **WHEN** an admin deletes selected lines and changes nothing else
- **THEN** nothing is saved until the admin clicks Save or edits a line

### Requirement: Save status in the editor
The editor SHALL show whether it is saving, everything is saved, or there are unsaved changes. When an automatic save cannot be done, it SHALL keep the edits, say why next to the status without a pop-up, and try again after the next line edit. If it fails after the admin left the editor, a message SHALL say so.

#### Scenario: New line without text
- **WHEN** an admin edits one line while another line has no text yet
- **THEN** nothing is saved, and the status says that every line needs a speaker and text

#### Scenario: Verses changed elsewhere
- **WHEN** an automatic save is refused because the verses were saved somewhere else
- **THEN** the typed text stays in the editor and the status shows the "changed somewhere else" message

### Requirement: Lines keep their identity across saves
A line added in the editor SHALL keep one permanent identity through every later save, whatever lines are added or removed around it.

#### Scenario: Inserting above a new line
- **WHEN** an admin adds a line, it is saved, and a line is then inserted above it and saved
- **THEN** every line has its own identity and the first added line keeps the one it had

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

### Requirement: How long a match must be
This does not cover possible multis. Where both parts end a phrase, which is the end of the line, punctuation, or the end of a saved multi, at least three syllables SHALL match. Anywhere else at least five SHALL match, with all three distinct sounds among them. Where matches overlap, those at phrase ends SHALL come first, then the longest.

#### Scenario: Start of two lines
- **WHEN** two lines in a row start with five matching syllables that hold all three sounds, with no punctuation after them
- **THEN** both starts get drafts

#### Scenario: Short match inside a phrase
- **WHEN** two lines that do not rhyme at the end share four sounds in a row in the middle of a phrase
- **THEN** neither gets a draft there

### Requirement: Several drafts on one line
A line with several drafts SHALL have a row for each in the review. A draft that rhymes within its own line SHALL name the words it rhymes with. Two ticked drafts SHALL NOT overlap: ticking or correcting one SHALL untick those it overlaps.

#### Scenario: Several drafts on one line
- **WHEN** a line has drafts on "flex mabuti" and "best pa huli"
- **THEN** each has its own row, and the admin can approve one and leave out the other

#### Scenario: Correction over another draft
- **WHEN** an admin extends a draft over the syllables of another ticked draft
- **THEN** the other one is unticked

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

### Requirement: Editing a draft in the review
Each draft in the review SHALL have an Edit button that opens the multi form under its row, filled in with its syllables, sounds and colours. The form SHALL be scrolled into view when it opens.

#### Scenario: Lowest row
- **WHEN** an admin clicks Edit on the lowest visible row of a long review
- **THEN** the list scrolls until the form can be seen, and its first field has the focus

#### Scenario: Saving the edit
- **WHEN** an admin changes the syllables or sounds and clicks "Use this"
- **THEN** the draft is changed and ticked, and nothing is saved until the drafts are approved

### Requirement: One reference per emcee in a battle
The highlight reference form SHALL NOT add a reference to an emcee, or change one to an emcee, that another reference in the same battle's verses already points at. While such an emcee is picked, the form SHALL show an alert that the emcee was already referenced, with the line of the earlier reference, and its save button SHALL be disabled. Repeated references stored before this rule SHALL stay, SHALL NOT stop the verses from saving, and SHALL be deletable.

#### Scenario: Emcee already referenced
- **WHEN** line 1 references Loonie and an admin highlights text on line 2 and picks Loonie
- **THEN** the form says that this emcee was already referenced on line 1, and the reference cannot be added

#### Scenario: Another emcee
- **WHEN** the admin then picks an emcee that the battle does not reference yet
- **THEN** the alert is gone and the reference can be added

#### Scenario: Editing the only reference
- **WHEN** an admin opens the battle's only reference to an emcee
- **THEN** there is no alert and it can be saved

#### Scenario: Earlier reference deleted
- **WHEN** an admin deletes the battle's only reference to an emcee
- **THEN** that emcee can be referenced again

#### Scenario: Repeats from before
- **WHEN** a battle already has two references to one emcee and an admin edits a line
- **THEN** the verses save, with both references kept

### Requirement: Going to what stops a save
When a line or a reference stops a save made with the Save button, the editor SHALL scroll to its line, opening the line's tab and expanding a collapsed speaker when needed. For a line or verse group reference it SHALL also open the window where the reference is edited. When an automatic save is stopped, the editor SHALL NOT move; a button next to the save status SHALL go there instead. Once the problem is fixed, the status SHALL no longer show it.

#### Scenario: Saving with an unfinished line reference
- **WHEN** an admin clicks Save while a line far down the list has a reference without a target line
- **THEN** the list scrolls to that line and its references window opens with the target line field marked

#### Scenario: Unfinished reference in a hidden line
- **WHEN** the unfinished reference is on a hidden line and the admin clicks Save in the Lyrics tab
- **THEN** the Hidden lyrics tab opens at that line

#### Scenario: Automatic save stopped
- **WHEN** an admin types in a line while another line has an unfinished reference
- **THEN** the list stays where it is, and the status names the other line with a button that goes to it

#### Scenario: Line without text
- **WHEN** an admin clicks Save while line 3 has no text
- **THEN** the message names line 3 and the list scrolls to it

### Requirement: Unfinished references are marked
A line or verse group with a reference that is not filled in SHALL be marked red, and the reference's chip SHALL say what is missing. Where a saved or listed reference is edited, each empty field SHALL say that it has to be filled in.

#### Scenario: Chip of an unfinished reference
- **WHEN** an admin adds a line reference and closes the window without picking a battle
- **THEN** the line is marked red and its chip says that the target battle and target line are missing

#### Scenario: Filled in
- **WHEN** the admin then picks a target battle and a target line
- **THEN** the red mark is gone

### Requirement: Highlight references are added complete
The highlight reference form SHALL NOT add or save a reference that is not filled in. Its save button SHALL be disabled, and the form SHALL say what is missing.

#### Scenario: No emcee picked
- **WHEN** an admin highlights text and picks no emcee
- **THEN** the form says that the emcee is missing and the reference cannot be added

### Requirement: Finding a verse group to reference
The target verse group list of a reference SHALL show the verse groups of every battle as soon as it opens, without typing. Typing SHALL keep the groups whose name, emcee and battle name together contain every typed word, in any order, ignoring capitals and punctuation. A group of another battle SHALL be listed with its battle's name.

#### Scenario: Opening the list
- **WHEN** an admin chooses "Verse group" for a highlight and opens the list without typing
- **THEN** "Mhot vs Onaks · 12 month bars" is listed

#### Scenario: Punctuation differs
- **WHEN** the admin types "12-month-bars"
- **THEN** "Mhot vs Onaks · 12 month bars" is found

#### Scenario: Searching by battle
- **WHEN** the admin types "bars mhot"
- **THEN** "Mhot vs Onaks · 12 month bars" is found

### Requirement: Referenced verse groups are named
Wherever the editor shows a reference to a verse group, it SHALL show the group's name, with its battle when it is in another battle, and not its id.

#### Scenario: Highlight chip of another battle's group
- **WHEN** a highlight on "buwan" references the group "12 month bars" of Mhot vs Onaks
- **THEN** its chip reads "buwan · Mhot vs Onaks · 12 month bars", also after the page is reloaded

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

### Requirement: Collapsing every speaker's lines
The editor SHALL have a "Collapse all" button that collapses every run of two or more lines in a row by one speaker in the open tab. Once all of them are collapsed it SHALL say "Expand all" and expand them. It SHALL be disabled when the open tab has no such run. The line at the top of the list, or the collapsed row that has it, SHALL stay at the top. It SHALL NOT change any line, the selection or the other tab, create an undo step or count as an unsaved edit.

#### Scenario: Outline of a battle
- **WHEN** an admin clicks "Collapse all" in a battle whose speakers take long turns
- **THEN** each turn is one row, and the button says "Expand all"

#### Scenario: Expanding all
- **WHEN** every turn is collapsed and an admin clicks "Expand all"
- **THEN** every line is shown again, unchanged

#### Scenario: Some already collapsed
- **WHEN** one of three turns is collapsed
- **THEN** the button says "Collapse all", and clicking it collapses the other two

#### Scenario: Nothing to collapse
- **WHEN** no two lines in a row in the open tab have the same speaker
- **THEN** the button is disabled

### Requirement: Verse editor toolbar
The toolbar SHALL keep its controls in named groups: editing (undo, redo, Add line, Generate verse range) and search in the first row, and the list's view (Collapse all, and the Timestamps, Speakers and Rounds switches) and multis (Highlight multis, Find multis, Review multis) in the second. The speaker and round managers SHALL open from buttons beside their switches named "Manage speakers" and "Manage rounds". On a narrow screen groups SHALL continue on the next line, with no control cut off.

#### Scenario: Managing rounds
- **WHEN** an admin clicks "Manage rounds" beside the Rounds switch
- **THEN** the round manager opens

#### Scenario: Narrow editor
- **WHEN** the editor is too narrow for a row
- **THEN** the groups that do not fit continue below, and every control can be reached

### Requirement: Showing what a draft rhymes with
Pointing at the text that says what a draft rhymes with, or focusing it, SHALL make the draft's syllables and those it rhymes with stand out in the list. A rhyming multi that cannot be seen in the list SHALL be shown with its line next to that text. Pressing the text SHALL scroll the list to the rhyming multi.

#### Scenario: Rhyming line in sight
- **WHEN** an admin points at "rhymes with line 129" on a draft of line 128
- **THEN** the draft and the rhyming syllables of line 129 stand out, and stop doing so when the pointer leaves

#### Scenario: Rhyming line out of sight
- **WHEN** the rhyming multi is scrolled out of the list or was saved before
- **THEN** its line is shown next to the text with its syllables highlighted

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
- **THEN** the review closes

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

### Requirement: Ticking all drafts
The review SHALL show how many of its drafts are ticked, and SHALL have a Select all and a Deselect all button that tick and untick every draft in the review. Drafts outside the review SHALL NOT change. Where two drafts overlap, Select all SHALL keep the one that was ticked.

#### Scenario: Select all
- **WHEN** two of five drafts are ticked and an admin presses Select all
- **THEN** all five are ticked and can be approved together, and nothing is saved yet

#### Scenario: Deselect all
- **WHEN** an admin presses Deselect all
- **THEN** no draft is ticked, and all of them stay in the review
