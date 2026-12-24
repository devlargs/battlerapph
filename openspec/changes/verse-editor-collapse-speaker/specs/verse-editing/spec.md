## ADDED Requirements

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
- **THEN** the run expands and the new line is ready for text

#### Scenario: Video plays a hidden line
- **WHEN** the video reaches a line inside a collapsed run
- **THEN** the collapsed row is highlighted and stays collapsed
