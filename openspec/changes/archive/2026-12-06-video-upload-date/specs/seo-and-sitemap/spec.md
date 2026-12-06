## ADDED Requirements

### Requirement: Battle video upload date and duration
The battle video description SHALL always include an upload date: the video's YouTube publish time when known, otherwise the battle's event date, otherwise when the battle was added to the site. It SHALL include the video's duration in ISO 8601 form when known and omit it otherwise.

#### Scenario: Publish time known
- **WHEN** a battle's video has a known publish time and the event has a date
- **THEN** the upload date is the publish time, not the event date

#### Scenario: Publish time unknown
- **WHEN** a battle's video has no known publish time and the event has a date
- **THEN** the upload date is the event date

#### Scenario: No publish time and no event date
- **WHEN** neither the publish time nor the event date is known
- **THEN** the upload date is when the battle was added

#### Scenario: Duration known
- **WHEN** the video is 12 minutes 5 seconds long
- **THEN** the description's duration is `PT12M5S`
