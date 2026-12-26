## ADDED Requirements

### Requirement: Moving the selected-lines bar
Admins SHALL be able to move the selected-lines bar within the editor by dragging its handle, or with the arrow keys while the handle has focus. The bar SHALL start at the bottom centre, SHALL stay where it was put until the editor is closed, and SHALL always remain fully inside the editor when the editor is large enough to hold it. Double-clicking the handle, or pressing Home on it, SHALL put the bar back at the bottom centre. Moving the bar SHALL NOT change the selection or the lines.

#### Scenario: Last line covered
- **WHEN** the last line is selected, the bar covers it and an admin drags the bar up by its handle
- **THEN** the last line is visible and still selected

#### Scenario: Selecting again
- **WHEN** an admin has moved the bar, clears the selection and selects another line
- **THEN** the bar appears where they put it

#### Scenario: Dragged past the edge
- **WHEN** an admin drags the bar beyond the edge of the editor, or makes the window smaller after moving it
- **THEN** the bar stops inside the edge

#### Scenario: Putting it back
- **WHEN** an admin double-clicks the handle of a moved bar
- **THEN** the bar returns to the bottom centre
