# youtube-integration Specification

## Purpose
Defines the YouTube service that fetches battle thumbnails and view/like counts, and lets anyone refresh a battle's counts at most once a day.

## Requirements

### Requirement: POST-only JSON service
The YouTube service SHALL accept only POST requests with a JSON object body (plus CORS preflight), answering other methods with 405 and a non-object body with 400. Errors SHALL be returned as `{ error }` with a non-2xx status.

#### Scenario: GET request
- **WHEN** a caller sends a GET request
- **THEN** the response is 405 with the error "Use POST."

### Requirement: Fetch a thumbnail
Admins SHALL be able to request a battle thumbnail for a YouTube link (watch, embed, shorts or youtu.be form). The service SHALL use the highest-resolution thumbnail YouTube offers, store it in the images bucket and return its public URL.

#### Scenario: Valid video link
- **WHEN** an admin requests a thumbnail for a valid YouTube link and battle name
- **THEN** the response contains the stored image URL

#### Scenario: Not a YouTube link
- **WHEN** an admin requests a thumbnail for a non-YouTube link
- **THEN** the response is 400 "That is not a YouTube video link."

#### Scenario: Caller is not signed in
- **WHEN** a caller without a session requests a thumbnail
- **THEN** the response is 401 "Sign in first."

### Requirement: Fetch combined counts
Admins SHALL be able to request the combined views and likes of a list of YouTube links; duplicate videos SHALL be counted once, and the service SHALL return zeros when counts cannot be fetched.

#### Scenario: Two different videos
- **WHEN** an admin requests counts for two different videos
- **THEN** the response is the sum of both videos' views and likes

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

### Requirement: Stale video details cleared
When a battle's first video link changes, its stored publish time and duration SHALL be cleared until the next refresh records the new video's.

#### Scenario: First video replaced
- **WHEN** an admin replaces a battle's first YouTube link
- **THEN** the battle has no stored publish time or duration
