## MODIFIED Requirements

### Requirement: Featured battle of the month
Admins SHALL be able to feature a battle for a month, defaulting to the current month in Philippine time (UTC+8) whatever the admin's own time zone. Each month has at most one featured battle; featuring another for the same month SHALL replace it.

#### Scenario: Replacing a month's feature
- **WHEN** an admin features a second battle for a month that already has one
- **THEN** the second battle is that month's feature

#### Scenario: Admin abroad
- **WHEN** an admin whose computer is set to a US time zone opens the dialog at 1 March 03:00 Philippine time
- **THEN** the month defaults to March
