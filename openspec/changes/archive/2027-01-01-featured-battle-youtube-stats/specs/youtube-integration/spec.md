# Spec Delta

## ADDED Requirements

### Requirement: Frequent recount of the featured battle
The service SHALL be asked every 30 minutes to recount the battle featured for the current month in Philippine time (UTC+8), however recently it was last counted. It SHALL store what a daily recount stores, under the same rule for the battle's last-updated date, and SHALL NOT count towards the visitors' refresh limits.

#### Scenario: Featured battle counted an hour ago
- **WHEN** the recount runs and this month's featured battle was last counted an hour ago
- **THEN** its views, likes and counted date are updated

#### Scenario: Nothing to count
- **WHEN** the recount runs and no battle is featured this month, or the featured battle has no video yet
- **THEN** the response is successful with no battle counted, and YouTube is not asked

### Requirement: Failed featured recount
When no counts could be stored for a featured battle that has a video, the answer SHALL be an error, and the stored counts and counted date SHALL stay as they were.

#### Scenario: YouTube returns no counts
- **WHEN** the recount runs and YouTube fails or returns no counts for the featured battle's video
- **THEN** the response is 502 and the battle keeps its counts and counted date

### Requirement: Only the secret key starts a featured recount
A recount of the featured battle SHALL run only for a caller holding the project's secret key. Any other request for one SHALL be answered 403 without asking YouTube or writing to a battle.

#### Scenario: Visitor asks for a featured recount
- **WHEN** a caller without the secret key requests a recount of the featured battle
- **THEN** the response is 403 and YouTube is not asked
