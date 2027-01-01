# Spec Delta

## ADDED Requirements

### Requirement: Exact YouTube views in admin tables
Every admin table that shows a battle's YouTube views in short form SHALL show the exact stored count, with commas between thousands, in a tooltip while the value is hovered or touched. The table itself SHALL keep showing the short form. A battle with no recorded views SHALL show 0 in both.

#### Scenario: Hovering views on the Battles page
- **WHEN** an admin hovers "4.3m" in the Youtube Views column of a battle with 4321321 views
- **THEN** a tooltip shows "4,321,321" and the cell still shows "4.3m"

#### Scenario: Hovering views of another battle
- **WHEN** an admin hovers "1.2m" in the Youtube Views column of the Battles page, on a battle with 1234567 views
- **THEN** a tooltip shows "1,234,567"

#### Scenario: No recorded views
- **WHEN** an admin hovers the views of a battle with no recorded views
- **THEN** the tooltip shows "0"

## MODIFIED Requirements

### Requirement: Ordering lists
Lists SHALL be ordered by the chosen column; with none chosen, by the searched column ascending while searching, otherwise newest first, unless the page's own specification names another default order. Clicking a sortable header SHALL flip the direction and return to page 1.

#### Scenario: Default order
- **WHEN** an admin opens a list without searching or sorting, and the page names no default order of its own
- **THEN** the newest records are first

#### Scenario: Page with its own default order
- **WHEN** an admin opens the Battles page without searching or sorting
- **THEN** the most recently updated battles are first

### Requirement: Advanced filters panel
A list page with filters or orderings beyond All/Complete/Incomplete SHALL offer them in one "Advanced filters" panel, opened from a button in the page header, and SHALL NOT show them as separate controls in the header. Every on/off toggle in the panel SHALL be the same kind of switch with a label and a short description. Options of one field that can be combined MAY be offered as one labelled dropdown where several can be picked, and options of one field that exclude each other as one where a single option can be picked and cleared. The button SHALL show the number of filters in use, counting each toggle that is on and each dropdown with at least one option picked as one, and SHALL show no number when none is in use. Changing a toggle or dropdown SHALL apply at once, keep the panel open and return the list to page 1. A list page with no such filters SHALL NOT show the button.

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

#### Scenario: Options that exclude each other
- **WHEN** an admin with "Has video" picked in the Video dropdown of the Battles page picks "No video yet"
- **THEN** "No video yet" replaces "Has video", the panel stays open and the button counts the dropdown once

## REMOVED Requirements

### Requirement: Exact YouTube views on hover
**Reason**: Its examples name the Verses page, which is merged into the Battles page.
**Migration**: None; the same behaviour is now "Exact YouTube views in admin tables".
