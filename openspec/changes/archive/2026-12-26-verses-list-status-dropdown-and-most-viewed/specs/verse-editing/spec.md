# verse-editing Delta

## MODIFIED Requirements

### Requirement: Verses list
The Verses page SHALL list battles with search by name or YouTube id, a verse-completeness filter, sorting by battle, YouTube views, status or update time, each battle's YouTube views, and a status of Empty, In Progress or Published. Until an admin picks another sort, the list SHALL show the most recently updated battles first, across all pages and also while searching or filtering, with the Updated At header marked as sorted; "Clear Filters" SHALL return to this order, and the order alone SHALL NOT count as an active filter. Each battle SHALL have exactly one action for editing its verses, "Edit verses", which opens the editor page; there SHALL be no second editor for the same verses.

#### Scenario: Status shown
- **WHEN** a battle has lines but is not published
- **THEN** its status reads In Progress

#### Scenario: One way to edit verses
- **WHEN** an admin clicks "Edit verses" on a battle in the Verses list
- **THEN** the editor page for that battle opens

#### Scenario: Most viewed first
- **WHEN** an admin sorts the Verses page by YouTube views, highest first
- **THEN** the most viewed battle is first and "Clear Filters" is shown

#### Scenario: Recently updated first
- **WHEN** an admin opens the Verses page
- **THEN** each battle shows its YouTube views, the battle updated last is first, and "Clear Filters" is not shown

#### Scenario: Searching keeps the order
- **WHEN** an admin searches the Verses page without picking a sort
- **THEN** the matching battles are listed most recently updated first

#### Scenario: Returning to the default order
- **WHEN** an admin sorts the Verses page by battle and clicks "Clear Filters"
- **THEN** the most recently updated battles are first again

#### Scenario: Refreshed view counts
- **WHEN** only a battle's stored YouTube views are refreshed
- **THEN** the battle keeps its place in the default order

### Requirement: Filtering the Verses list by status
The Verses page SHALL offer one "Status" dropdown in its "Advanced filters" panel with the options Empty, In Progress and Published, of which an admin can pick several. With one or more picked, the list SHALL show only battles whose status is any of those picked; with none picked, it SHALL show every status. The panel SHALL stay open while picking. The dropdown SHALL apply together with the search, the All/Complete/Incomplete filter and "Most Viewed", and "Clear Filters" SHALL empty it.

#### Scenario: One status
- **WHEN** an admin picks "Empty" in the Status dropdown
- **THEN** only battles with status Empty are listed, from page 1, and the Advanced filters button shows the number 1

#### Scenario: Several statuses
- **WHEN** an admin picks "Empty" and "In Progress"
- **THEN** battles with either status are listed, no Published battle is, and the button shows the number 1

#### Scenario: Removing a status
- **WHEN** an admin with "Empty" and "In Progress" picked removes "In Progress"
- **THEN** only battles with status Empty are listed

#### Scenario: Together with completeness
- **WHEN** an admin picks "Incomplete" and the status "Published"
- **THEN** only published battles whose verses are marked incomplete are listed

#### Scenario: Status changes while filtered
- **WHEN** an admin viewing only In Progress battles publishes one
- **THEN** the list is fetched again and the battle leaves it

#### Scenario: Clearing
- **WHEN** an admin clicks "Clear Filters" with statuses picked
- **THEN** the dropdown is empty and battles of every status are listed

## ADDED Requirements

### Requirement: Most Viewed switch on the Verses page
The Verses page SHALL offer a "Most Viewed" switch in its "Advanced filters" panel that orders the list by YouTube views, highest first, across all pages, and returns to page 1. Turning it off SHALL return the list to its default order. It SHALL be on exactly while the list is sorted by YouTube views, highest first, however that order was chosen. It SHALL combine with the search and the other filters, and "Clear Filters" SHALL turn it off.

#### Scenario: Turning it on
- **WHEN** an admin turns on "Most Viewed"
- **THEN** the most viewed battle is first, from page 1, and the Youtube Views header is marked as sorted

#### Scenario: Turning it off
- **WHEN** an admin turns "Most Viewed" off
- **THEN** the most recently updated battles are first again

#### Scenario: Together with a status
- **WHEN** an admin picks the status "Empty" and turns on "Most Viewed"
- **THEN** only Empty battles are listed, most viewed first, and the button shows the number 2

#### Scenario: Picking another sort
- **WHEN** an admin with "Most Viewed" on sorts by another column
- **THEN** the switch is off
