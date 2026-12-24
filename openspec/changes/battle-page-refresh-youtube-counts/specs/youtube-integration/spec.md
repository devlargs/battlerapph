## MODIFIED Requirements

### Requirement: Daily refresh
Anyone, signed in or not, SHALL be able to ask for a battle's counts to be refreshed by battle slug. The caller SHALL supply only the slug; counts SHALL come only from YouTube. A refresh SHALL be attempted at most once per 24 hours per battle, whoever asks, and the attempt SHALL use only the battle's first video. Each attempt SHALL also record that video's YouTube publish time and duration when YouTube returns them, even if it returns no counts, and whether YouTube has a 1280×720 thumbnail for it. The battle's counted date SHALL change only when counts are stored. A successful or too-soon answer SHALL carry the battle's stored views, likes and counted date.

#### Scenario: Visitor refreshes old counts
- **WHEN** a caller without a session requests a refresh for a battle last counted two days ago and YouTube returns counts
- **THEN** the battle's views, likes and counted date are updated and the response is success "YouTube views updated successfully" with the new counts

#### Scenario: Caller sends counts
- **WHEN** a refresh request also carries view or like numbers
- **THEN** they are ignored

#### Scenario: Publish time and duration recorded
- **WHEN** a refresh attempt runs and YouTube returns the video's publish time and duration
- **THEN** the battle stores both

#### Scenario: Too soon
- **WHEN** a refresh is requested within 24 hours of the last count or attempt
- **THEN** YouTube is not asked, and the response is not successful, with "YouTube views were updated less than 24 hours ago" and the stored counts

#### Scenario: Two visitors at once
- **WHEN** two callers request a refresh of the same battle at the same moment
- **THEN** YouTube is asked once

#### Scenario: YouTube returns no counts
- **WHEN** a refresh attempt runs and YouTube returns no counts
- **THEN** the stored counts and counted date stay as they were, and the battle is not attempted again for 24 hours

#### Scenario: Unknown battle
- **WHEN** a refresh is requested for a slug no battle has
- **THEN** the response is 404 "Battle not found."

#### Scenario: Large thumbnail recorded
- **WHEN** a refresh attempt runs and YouTube has the video's 1280×720 thumbnail
- **THEN** the battle is recorded as having it

#### Scenario: Thumbnail check fails
- **WHEN** YouTube's picture server does not answer during a refresh
- **THEN** what was recorded about the thumbnail stays as it was

## ADDED Requirements

### Requirement: Refresh limits
The service SHALL start at most 30 refreshes an hour for one visitor address and at most 2,000 in any 24 hours in total, and SHALL answer 429 beyond either without asking YouTube or writing to the battle. IPv6 addresses in the same /64 SHALL count as one, and callers whose address cannot be read SHALL share one allowance. Requests answered without a refresh SHALL NOT count. Callers holding the project's secret key SHALL be exempt from both limits, but their refreshes SHALL count towards the total. Visitors SHALL NOT be able to read who asked for a refresh, and an address SHALL NOT be used or kept for anything but these limits.

#### Scenario: One address refreshing many battles
- **WHEN** an address that started 30 refreshes in the last hour requests another
- **THEN** the response is 429 and YouTube is not asked

#### Scenario: Many addresses at once
- **WHEN** 2,000 refreshes were started in the last 24 hours and a visitor requests another
- **THEN** the response is 429 and YouTube is not asked

#### Scenario: Changing address inside one network
- **WHEN** a caller uses a different IPv6 address of the same /64 for each request
- **THEN** all of them count towards the same 30 an hour

#### Scenario: Backfill script
- **WHEN** a caller holding the secret key refreshes more than 30 battles in an hour
- **THEN** none of them is refused for the limits
