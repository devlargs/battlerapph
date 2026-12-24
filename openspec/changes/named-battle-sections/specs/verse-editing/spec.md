## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Line editor
The editor page SHALL offer adding lines (an Add line button that appends a line at the end, and Ctrl+Enter that inserts one below the current line), deleting empty lines with Backspace (keeping the last line), pasting several lines at once, undo/redo up to 200 steps, search, a video player, speaker and round managers (Intro, rounds 1–5, Judging and Results by default), and verse groups over consecutive selected lines. Unsaved edits SHALL survive leaving the page until reload.

#### Scenario: Pasting several lines
- **WHEN** an admin pastes three lines of text
- **THEN** three lines are created
