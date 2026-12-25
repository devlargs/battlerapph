# verse-editing Specification Delta

## ADDED Requirements

### Requirement: Filtering the Verses list by status
The Verses page SHALL offer three switches in its "Advanced filters" panel: Empty, In Progress and Published. With one or more on, the list SHALL show only battles whose status is any of those turned on; with none on, it SHALL show every status. The status switches SHALL apply together with the search and the All/Complete/Incomplete filter, and "Clear Filters" SHALL turn them off.

#### Scenario: One status
- **WHEN** an admin turns on "Empty" in the Advanced filters panel
- **THEN** only battles with status Empty are listed, from page 1, and the button shows the number 1

#### Scenario: Several statuses
- **WHEN** an admin turns on "Empty" and "In Progress"
- **THEN** battles with either status are listed and no Published battle is

#### Scenario: Together with completeness
- **WHEN** an admin picks "Incomplete" and turns on "Published"
- **THEN** only published battles whose verses are marked incomplete are listed

#### Scenario: Status changes while filtered
- **WHEN** an admin viewing only In Progress battles publishes one
- **THEN** the list is fetched again and the battle leaves it

#### Scenario: Clearing
- **WHEN** an admin clicks "Clear Filters" with status switches on
- **THEN** every status switch turns off and battles of every status are listed
