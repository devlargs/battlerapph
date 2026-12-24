# Spec Delta

## ADDED Requirements

### Requirement: Resizable table columns
Every table in the admin console SHALL let an admin change the width of each column by dragging a handle on the right edge of its header. Resizing one column SHALL leave the other columns' widths unchanged, and the table SHALL scroll sideways when the columns no longer fit. A column SHALL NOT become narrower than 48 px. The handle SHALL be reachable with the keyboard, where the Left and Right arrow keys narrow and widen the column, and SHALL have a name that says which column it resizes. Double-clicking a handle SHALL return the whole table to automatic widths. Widths SHALL be remembered per table in the browser, and SHALL stay as set while the admin pages, sorts, searches or reloads. Until an admin resizes a column, a table SHALL size its columns automatically.

#### Scenario: Widening a column
- **WHEN** an admin drags the handle of the "Short Description" column on the Emcees page 120 px to the right
- **THEN** that column is 120 px wider and every other column keeps its width

#### Scenario: Widths survive a reload
- **WHEN** an admin resizes a column on the Battles page and reloads the page
- **THEN** the column has the width the admin set

#### Scenario: Each table keeps its own widths
- **WHEN** an admin resizes a column on the Emcees page and opens the Leagues page
- **THEN** the Leagues table still sizes its columns automatically

#### Scenario: Resetting
- **WHEN** an admin double-clicks a column handle on a resized table
- **THEN** the table returns to automatic widths and stays that way after a reload

#### Scenario: Keyboard
- **WHEN** an admin focuses the handle named "Resize Alias column" and presses the Right arrow key
- **THEN** the Alias column becomes wider

#### Scenario: Narrowest width
- **WHEN** an admin drags a handle far to the left
- **THEN** the column stops at 48 px

#### Scenario: Sorting is not triggered
- **WHEN** an admin drags the handle of a sortable column
- **THEN** the list's sort order does not change
