## ADDED Requirements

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
