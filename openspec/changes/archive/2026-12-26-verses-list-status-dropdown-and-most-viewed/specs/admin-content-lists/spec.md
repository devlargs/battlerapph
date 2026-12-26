# admin-content-lists Delta

## MODIFIED Requirements

### Requirement: Ordering lists
Lists SHALL be ordered by the chosen column; with none chosen, by the searched column ascending while searching, otherwise newest first, unless the page's own specification names another default order. Clicking a sortable header SHALL flip the direction and return to page 1.

#### Scenario: Default order
- **WHEN** an admin opens a list without searching or sorting, and the page names no default order of its own
- **THEN** the newest records are first

#### Scenario: Page with its own default order
- **WHEN** an admin opens the Verses page without searching or sorting
- **THEN** the most recently updated battles are first

### Requirement: Advanced filters panel
A list page with filters or orderings beyond All/Complete/Incomplete SHALL offer them in one "Advanced filters" panel, opened from a button in the page header, and SHALL NOT show them as separate controls in the header. Every on/off toggle in the panel SHALL be the same kind of switch with a label and a short description. Options of one field that can be combined MAY be offered as one labelled dropdown where several can be picked. The button SHALL show the number of filters in use, counting each toggle that is on and each dropdown with at least one option picked as one, and SHALL show no number when none is in use. Changing a toggle or dropdown SHALL apply at once, keep the panel open and return the list to page 1. A list page with no such filters SHALL NOT show the button.

#### Scenario: Battles page
- **WHEN** an admin opens the Battles page
- **THEN** "No winner yet" is not in the header row, and clicking "Advanced filters" shows it as a switch

#### Scenario: Count of active toggles
- **WHEN** an admin turns on "Most battles" and "No picture" on the Emcees page and closes the panel
- **THEN** the button reads "Advanced filters" with the number 2

#### Scenario: Clearing filters
- **WHEN** an admin clicks "Clear Filters" with toggles on and dropdown options picked
- **THEN** every toggle turns off, every dropdown is empty and the button shows no number

#### Scenario: Page without toggles
- **WHEN** an admin opens the Leagues page
- **THEN** no "Advanced filters" button is shown

#### Scenario: Count of a dropdown
- **WHEN** an admin picks two options in one dropdown and turns on one toggle
- **THEN** the button shows the number 2
