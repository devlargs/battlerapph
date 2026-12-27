# Spec Delta

## ADDED Requirements

### Requirement: Choosing visible table columns
Every table in the admin console SHALL have a "Columns" button that opens a panel with a checkbox per column. Changing one SHALL hide or show that column at once and keep the panel open. The button SHALL show how many columns are hidden, if any. "Show all columns" SHALL show every column again. The last visible column SHALL NOT be hideable. Hiding a column SHALL NOT change the list's search, filters or sort order.

#### Scenario: Hiding a column
- **WHEN** an admin opens "Columns" on the Battles page and unticks "Youtube Likes"
- **THEN** the Youtube Likes header and its cells disappear, the panel stays open and the button shows the number 1

#### Scenario: Showing everything again
- **WHEN** an admin with three hidden columns clicks "Show all columns"
- **THEN** all columns are shown in their original order and the button shows no number

#### Scenario: Last visible column
- **WHEN** only one column is still visible
- **THEN** its checkbox is disabled

### Requirement: Remembering visible table columns
The columns an admin hides SHALL be remembered per table in the browser's local storage, and SHALL stay hidden while the admin pages, sorts, searches, opens another admin page or reloads. Until an admin hides a column, a table SHALL show all of its columns. Hiding a column SHALL NOT discard column widths the admin has set.

#### Scenario: Choice survives navigation and reload
- **WHEN** an admin hides a column on the Battles page, opens the Emcees page, returns to the Battles page and reloads
- **THEN** the column is still hidden

#### Scenario: Each table keeps its own choice
- **WHEN** an admin hides "Image" on the Battles page and opens the Events page
- **THEN** the Events table still shows its Image column

#### Scenario: Hiding a column of a resized table
- **WHEN** an admin has resized the columns of a table, hides one and shows it again
- **THEN** every column has the width it had before
