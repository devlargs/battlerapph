# youtube-integration Delta

## MODIFIED Requirements

### Requirement: Daily refresh
Admins, and callers holding the project's secret key, SHALL be able to ask for a battle's counts to be refreshed by battle slug. A refresh SHALL be attempted at most once per 24 hours per battle, and the attempt SHALL use only the battle's first video. Each attempt SHALL also record that video's YouTube publish time and duration when YouTube returns them, even if it returns no counts, and whether YouTube has a 1280×720 thumbnail for it.

#### Scenario: Caller is not signed in
- **WHEN** a caller without a session (or with only the anon key) requests a refresh
- **THEN** the response is 401 "Sign in first." and nothing is written

#### Scenario: Caller is not an admin
- **WHEN** a signed-in user without an admin role requests a refresh
- **THEN** the response is 403 "You do not have permission to do that."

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

#### Scenario: Large thumbnail recorded
- **WHEN** a refresh attempt runs and YouTube has the video's 1280×720 thumbnail
- **THEN** the battle is recorded as having it

#### Scenario: Thumbnail check fails
- **WHEN** YouTube's picture server does not answer during a refresh
- **THEN** what was recorded about the thumbnail stays as it was

### Requirement: Stale video details cleared
When a battle's first video link changes, its stored publish time, duration and large-thumbnail record SHALL be cleared until the next refresh records the new video's.

#### Scenario: First video replaced
- **WHEN** an admin replaces a battle's first YouTube link
- **THEN** the battle has no stored publish time, duration or large-thumbnail record
