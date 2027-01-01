# youtube-integration Specification

## Purpose
Defines the YouTube service that fetches battle thumbnails and view/like counts, recounts every battle once a day and the featured battle every 30 minutes, and lets anyone have a battle's counts refreshed at most once a day, within limits that prevent abuse.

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
Admins SHALL be able to request the combined views and likes of a list of YouTube links; duplicate videos SHALL be counted once, and the service SHALL return zeros when counts cannot be fetched. The service SHALL ask YouTube for at most 50 videos per call and sum the results, and SHALL reject a list of more than 100 links.

#### Scenario: Two different videos
- **WHEN** an admin requests counts for two different videos
- **THEN** the response is the sum of both videos' views and likes

#### Scenario: More than 50 videos
- **WHEN** an admin requests counts for 60 different videos
- **THEN** the response is the sum of all 60 videos' views and likes

#### Scenario: Too many links
- **WHEN** an admin requests counts for more than 100 links
- **THEN** the response is 400 "`videoUrls` can have at most 100 links."

### Requirement: Stale video details cleared
When a battle's first video link changes, its stored publish time, duration and large-thumbnail record SHALL be cleared until the next refresh records the new video's.

#### Scenario: First video replaced
- **WHEN** an admin replaces a battle's first YouTube link
- **THEN** the battle has no stored publish time, duration or large-thumbnail record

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

### Requirement: Read a playlist
Admins SHALL be able to request a playlist's title and its videos (id and title) in playlist order. The service SHALL read at most 200 videos and SHALL refuse a longer playlist. An unanswered or failed YouTube call SHALL be an error, never an empty playlist.

#### Scenario: Public playlist
- **WHEN** an admin requests a public or unlisted playlist of 70 videos
- **THEN** the response has its title and all 70 videos in order

#### Scenario: Private or missing playlist
- **WHEN** an admin requests a playlist YouTube does not show
- **THEN** the response is 404 "That playlist is private or does not exist."

#### Scenario: Too long
- **WHEN** an admin requests a playlist of more than 200 videos
- **THEN** the response is 400 and says the limit

#### Scenario: Not an admin
- **WHEN** a caller who is not an admin requests a playlist
- **THEN** the request is refused and YouTube is not asked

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
