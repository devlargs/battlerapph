# Spec Delta

## MODIFIED Requirements

### Requirement: Verses list
The Verses page SHALL list battles with search by name or YouTube id, a verse-completeness filter, sorting by battle, YouTube views, status or update time, each battle's YouTube views, and a status of Empty, In Progress or Published. Until an admin picks another sort, the list SHALL show the most viewed battles first, across all pages and also while searching or filtering, with the Youtube Views header marked as sorted; "Clear Filters" SHALL return to this order, and the order alone SHALL NOT count as an active filter. Each battle SHALL have exactly one action for editing its verses, "Edit verses", which opens the editor page; there SHALL be no second editor for the same verses.

#### Scenario: Status shown
- **WHEN** a battle has lines but is not published
- **THEN** its status reads In Progress

#### Scenario: One way to edit verses
- **WHEN** an admin clicks "Edit verses" on a battle in the Verses list
- **THEN** the editor page for that battle opens

#### Scenario: Most viewed first
- **WHEN** an admin opens the Verses page
- **THEN** each battle shows its YouTube views, the most viewed battle is first, and "Clear Filters" is not shown

#### Scenario: Searching keeps the order
- **WHEN** an admin searches the Verses page without picking a sort
- **THEN** the matching battles are listed most viewed first

#### Scenario: Returning to the default order
- **WHEN** an admin sorts the Verses page by battle and clicks "Clear Filters"
- **THEN** the most viewed battles are first again
