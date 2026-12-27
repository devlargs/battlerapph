# Spec Delta

## ADDED Requirements

### Requirement: Daily recount of every battle
Once a day the service SHALL recount every battle that has a video, whether or not anyone visited it, using the battle's first video and asking YouTube for at most 50 videos per call. Recounts SHALL NOT count towards the visitors' refresh limits.

#### Scenario: Battle nobody visited
- **WHEN** the daily recount runs and a battle's page was not opened for a week
- **THEN** the battle's views, likes and counted date are updated

#### Scenario: Battle without a video
- **WHEN** the daily recount runs and a battle has no video yet
- **THEN** the battle is left as it is

#### Scenario: Video not returned
- **WHEN** YouTube returns no counts for a video, or a call fails
- **THEN** those battles keep their counts and counted date, and the other battles are still updated

#### Scenario: Video replaced during a recount
- **WHEN** an admin replaces a battle's first video while the recount is running
- **THEN** the old video's counts are not stored on the battle

#### Scenario: Visitors' allowance
- **WHEN** the daily recount has updated every battle
- **THEN** visitors can still start as many refreshes as before

### Requirement: What a daily recount records
The daily recount SHALL store each video's views, likes and counted date, and its publish time and duration when YouTube returns them. It SHALL check for a 1280×720 thumbnail only where that was never recorded. A recount that changes nothing but the counts and counted date SHALL NOT change the battle's last-updated date.

#### Scenario: Only the counts changed
- **WHEN** the daily recount stores new counts for a battle whose video details were already recorded
- **THEN** the battle's last-updated date stays as it was

#### Scenario: Details never recorded
- **WHEN** the daily recount reaches a battle with no recorded publish time, duration or thumbnail check
- **THEN** the battle stores what YouTube returns for them

### Requirement: Only the schedule starts a recount
A recount of every battle SHALL run only for a run the schedule started within the last 10 minutes, and once per run. Any other request for one SHALL be answered 403 without asking YouTube or writing to a battle. The run log SHALL NOT be readable by visitors, signed-in users or admins through the site's API, and SHALL keep 30 days of runs.

#### Scenario: Visitor asks for a recount
- **WHEN** a caller requests a recount of every battle without a run the schedule started
- **THEN** the response is 403 and YouTube is not asked

#### Scenario: Run used twice
- **WHEN** a request repeats a run that was already used
- **THEN** the response is 403 and YouTube is not asked
