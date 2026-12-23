## MODIFIED Requirements

### Requirement: Verses list
The Verses page SHALL list battles with search by name or YouTube id, a verse-completeness filter, sorting by battle, status or update time, and a status of Empty, In Progress or Published. Each battle SHALL have exactly one action for editing its verses, "Edit verses", which opens the editor page; there SHALL be no second editor for the same verses.

#### Scenario: Status shown
- **WHEN** a battle has lines but is not published
- **THEN** its status reads In Progress

#### Scenario: One way to edit verses
- **WHEN** an admin clicks "Edit verses" on a battle in the Verses list
- **THEN** the editor page for that battle opens

### Requirement: Line editor
The editor page SHALL offer adding lines (an Add line button that appends a line at the end, and Ctrl+Enter that inserts one below the current line), deleting empty lines with Backspace (keeping the last line), pasting several lines at once, undo/redo up to 200 steps, search, a video player, speaker and round managers (rounds 1–5 by default), and verse groups over consecutive selected lines. Unsaved edits SHALL survive leaving the page until reload.

#### Scenario: Pasting several lines
- **WHEN** an admin pastes three lines of text
- **THEN** three lines are created

## ADDED Requirements

### Requirement: Editor works with no lines
The editor page SHALL open for a battle with no lines, and SHALL stay open with an empty list when every line is deleted, so such a battle can be started or saved empty.

#### Scenario: Starting a battle with no lines
- **WHEN** an admin opens the editor for a battle with no lines and clicks Add line
- **THEN** one empty line appears, ready for text

#### Scenario: Deleting every line
- **WHEN** an admin selects every line and deletes them
- **THEN** the editor stays open with an empty list and can still be saved
