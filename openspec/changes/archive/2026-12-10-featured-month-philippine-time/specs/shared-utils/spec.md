## MODIFIED Requirements

### Requirement: Featured month
The current month SHALL be given as `YYYY-MM` in Philippine time (UTC+8), whatever the device's time zone. A `YYYY-MM` value SHALL be labelled as the full month name and year in English. A value that is not a month SHALL be returned unchanged.

#### Scenario: Month label
- **WHEN** `2026-03` is labelled
- **THEN** the result is `March 2026`

#### Scenario: Unparseable month
- **WHEN** `soon` is labelled
- **THEN** the result is `soon`

#### Scenario: First hours of a month in the Philippines
- **WHEN** the current month is asked for at 2026-02-28T19:00:00Z (1 March 03:00 in the Philippines)
- **THEN** the result is `2026-03`
