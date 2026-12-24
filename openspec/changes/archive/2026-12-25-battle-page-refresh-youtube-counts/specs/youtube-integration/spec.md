## REMOVED Requirements

### Requirement: Daily refresh
**Reason**: Only admins and the secret key could refresh, so counts went stale. Visitors may now refresh, under limits.
**Migration**: Replaced by "Public daily refresh", "What a refresh records" and "Refresh limits". The request format is unchanged.

## ADDED Requirements

### Requirement: Public daily refresh
Anyone, signed in or not, SHALL be able to ask for a battle's counts to be refreshed by battle slug, at most one attempt per 24 hours per battle, whoever asks. The caller SHALL supply only the slug; counts SHALL come only from YouTube. A successful or too-soon answer SHALL carry the battle's stored views, likes and counted date.

#### Scenario: Visitor refreshes old counts
- **WHEN** a caller without a session requests a refresh for a battle last counted two days ago and YouTube returns counts
- **THEN** the battle's views, likes and counted date are updated and the response is success "YouTube views updated successfully" with the new counts

#### Scenario: Caller sends counts
- **WHEN** a refresh request also carries view or like numbers
- **THEN** they are ignored

#### Scenario: Too soon
- **WHEN** a refresh is requested within 24 hours of the last count or attempt
- **THEN** YouTube is not asked, and the response is not successful, with "YouTube views were updated less than 24 hours ago" and the stored counts

#### Scenario: Two visitors at once
- **WHEN** two callers request a refresh of the same battle at the same moment
- **THEN** YouTube is asked once

#### Scenario: Unknown battle
- **WHEN** a refresh is requested for a slug no battle has
- **THEN** the response is 404 "Battle not found."

### Requirement: What a refresh records
A refresh attempt SHALL use only the battle's first video. It SHALL record the video's YouTube publish time and duration when YouTube returns them, even if it returns no counts, and whether YouTube has a 1280×720 thumbnail for it. The counted date SHALL change only when counts are stored.

#### Scenario: Publish time and duration recorded
- **WHEN** a refresh attempt runs and YouTube returns the video's publish time and duration
- **THEN** the battle stores both

#### Scenario: YouTube returns no counts
- **WHEN** a refresh attempt runs and YouTube returns no counts
- **THEN** the stored counts and counted date stay as they were, and the battle is not attempted again for 24 hours

#### Scenario: Large thumbnail recorded
- **WHEN** a refresh attempt runs and YouTube has the video's 1280×720 thumbnail
- **THEN** the battle is recorded as having it

#### Scenario: Thumbnail check fails
- **WHEN** YouTube's picture server does not answer during a refresh
- **THEN** what was recorded about the thumbnail stays as it was

### Requirement: Refresh limits
The service SHALL start at most 30 refreshes an hour for one visitor address and at most 2,000 in any 24 hours in total, and SHALL answer 429 beyond either without asking YouTube or writing to the battle. Requests answered without a refresh SHALL NOT count. Callers holding the project's secret key SHALL be exempt from both limits, but their refreshes SHALL count towards the total.

#### Scenario: One address refreshing many battles
- **WHEN** an address that started 30 refreshes in the last hour requests another
- **THEN** the response is 429 and YouTube is not asked

#### Scenario: Many addresses at once
- **WHEN** 2,000 refreshes were started in the last 24 hours and a visitor requests another
- **THEN** the response is 429 and YouTube is not asked

#### Scenario: Changing address inside one network
- **WHEN** a caller uses a different IPv6 address of the same /64 for each request
- **THEN** all of them count towards the same 30 an hour

#### Scenario: Address cannot be read
- **WHEN** callers without a readable address request refreshes
- **THEN** they share one allowance of 30 an hour

#### Scenario: Backfill script
- **WHEN** a caller holding the secret key refreshes more than 30 battles in an hour
- **THEN** none of them is refused for the limits

### Requirement: Refresh addresses stay private
The addresses kept for the refresh limits SHALL NOT be readable by visitors, signed-in users or admins through the site's API, and SHALL be erased by the first refresh started more than an hour after they were stored.

#### Scenario: Reading attempts
- **WHEN** a visitor or a signed-in user reads the refresh attempts through the API
- **THEN** the read is refused
