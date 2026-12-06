## MODIFIED Requirements

### Requirement: Public daily refresh
Anyone SHALL be able to ask for a battle's counts to be refreshed by battle slug. A refresh SHALL be attempted at most once per 24 hours per battle, and the attempt SHALL use only the battle's first video. Each attempt SHALL also record that video's YouTube publish time and duration when YouTube returns them, even if it returns no counts.

#### Scenario: Successful refresh
- **WHEN** a refresh is requested for a battle not refreshed in the last 24 hours and YouTube returns counts
- **THEN** the battle's views and likes are updated and the response is success "YouTube views updated successfully"

#### Scenario: Publish time and duration recorded
- **WHEN** a refresh attempt runs and YouTube returns the video's publish time and duration
- **THEN** the battle stores both

#### Scenario: Too soon
- **WHEN** a refresh is requested within 24 hours of the last attempt
- **THEN** the response is not successful, with "YouTube views were updated less than 24 hours ago"

#### Scenario: Unknown battle
- **WHEN** a refresh is requested for a slug no battle has
- **THEN** the response is 404 "Battle not found."

## ADDED Requirements

### Requirement: Stale video details cleared
When a battle's first video link changes, its stored publish time and duration SHALL be cleared until the next refresh records the new video's.

#### Scenario: First video replaced
- **WHEN** an admin replaces a battle's first YouTube link
- **THEN** the battle has no stored publish time or duration
