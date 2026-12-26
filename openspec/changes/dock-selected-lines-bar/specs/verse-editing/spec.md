# verse-editing

## ADDED Requirements

### Requirement: Selected-lines bar never covers a line
The selected-lines bar SHALL sit in its own strip at the bottom of the editor, below the list of lines, and SHALL NOT overlap any line. The strip SHALL be present in both tabs whether or not lines are selected, and SHALL show a short hint instead of the actions while nothing is selected. Selecting or deselecting lines SHALL NOT change the height or the scroll position of the list when the editor is wide enough to show the actions in one row.

#### Scenario: Last line selected
- **WHEN** an admin scrolls to the end of the list and selects the last line
- **THEN** the whole last line is visible above the bar

#### Scenario: Selecting a line at the bottom edge
- **WHEN** an admin selects the lowest line in view
- **THEN** the bar's actions appear and that line stays where it was

#### Scenario: Nothing selected
- **WHEN** no line is selected
- **THEN** the strip shows a hint and none of the actions

## REMOVED Requirements

### Requirement: Moving the selected-lines bar
**Reason**: The bar no longer covers any line, so there is nothing to move it away from.
**Migration**: None. The bar is always under the list.
