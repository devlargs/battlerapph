# Spec Delta

## MODIFIED Requirements

### Requirement: Ordering lists
Lists SHALL be ordered by the chosen column; with none chosen, by the searched column ascending while searching, otherwise newest first, unless the page's own specification names another default order. Clicking a sortable header SHALL flip the direction and return to page 1.

#### Scenario: Default order
- **WHEN** an admin opens a list without searching or sorting, and the page names no default order of its own
- **THEN** the newest records are first

#### Scenario: Page with its own default order
- **WHEN** an admin opens the Verses page without searching or sorting
- **THEN** the most viewed battles are first
