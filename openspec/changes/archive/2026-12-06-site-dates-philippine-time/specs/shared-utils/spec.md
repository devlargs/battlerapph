## MODIFIED Requirements

### Requirement: Short display date
A date SHALL display as the short English month, two-digit day and year of its calendar day in Philippine time (UTC+8), whatever the device's time zone. A missing or unreadable date SHALL display as `-`.

#### Scenario: Valid date
- **WHEN** `2026-03-05T04:00:00Z` is displayed
- **THEN** the result is `Mar 05, 2026`

#### Scenario: Midnight in the Philippines
- **WHEN** `2024-03-09T16:00:00Z` (10 March 00:00 in the Philippines) is displayed on a device set to UTC
- **THEN** the result is `Mar 10, 2024`

#### Scenario: Invalid date
- **WHEN** `not a date` is displayed
- **THEN** the result is `-`

### Requirement: ISO calendar date
A date SHALL display as its `YYYY-MM-DD` calendar date in Philippine time (UTC+8), whatever the device's time zone. A missing or unreadable date SHALL display as `-`.

#### Scenario: Midnight in the Philippines
- **WHEN** `2024-03-09T16:00:00Z` is displayed
- **THEN** the result is `2024-03-10`

#### Scenario: Late-evening UTC time
- **WHEN** `2026-03-05T23:30:00Z` (6 March 07:30 in the Philippines) is displayed
- **THEN** the result is `2026-03-06`

#### Scenario: Midnight UTC
- **WHEN** `2026-03-05T00:00:00Z` is displayed
- **THEN** the result is `2026-03-05`

#### Scenario: Missing date
- **WHEN** no date is given
- **THEN** the result is `-`
