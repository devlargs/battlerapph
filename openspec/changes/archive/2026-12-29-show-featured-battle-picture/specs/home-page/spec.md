## MODIFIED Requirements

### Requirement: Featured battle of the month
The home page SHALL show the battle featured for the current month in Philippine time (UTC+8), with league, matchup, a play link and views, or "No featured battle this month" when none is set. A featured battle that has no video yet SHALL say "No video yet" in place of its views and offer "See the battle" instead of the play link. When the battle has a video, its picture SHALL be shown clearly, with no dark layer over it, at every screen width.

#### Scenario: No feature set
- **WHEN** no battle is featured for the current month
- **THEN** the home page says "No featured battle this month"

#### Scenario: First hours of a new month
- **WHEN** it is 1 March 03:00 in the Philippines (still 28 February in UTC) and both months have a featured battle
- **THEN** the home page shows March's featured battle

#### Scenario: Featured before its video is out
- **WHEN** this month's featured battle has no video yet
- **THEN** the home page shows its league and matchup with "No video yet" and a "See the battle" link

#### Scenario: Picture on a phone
- **WHEN** a visitor opens the home page on a phone and this month's featured battle has a video
- **THEN** the video's picture shows undimmed above the matchup, and tapping it opens the battle
