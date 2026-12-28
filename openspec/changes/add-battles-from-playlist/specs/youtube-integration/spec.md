## ADDED Requirements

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
