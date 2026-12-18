## MODIFIED Requirements

### Requirement: Battle list
The Battles page SHALL search by name or YouTube id, filter by completeness, sort by name, and show format, event, league, emcees (winners in green, others in red), promo, YouTube views and likes and picture. Each battle's name SHALL link to its first YouTube video, opening in a new tab; a battle with no readable video link SHALL show its name as plain text.

#### Scenario: Search by video id
- **WHEN** an admin searches a battle's YouTube id
- **THEN** that battle is listed

#### Scenario: Name opens the video
- **WHEN** an admin clicks a battle's name in the list
- **THEN** the battle's first YouTube video opens in a new browser tab and the Battles page stays open

#### Scenario: Battle without a video link
- **WHEN** a listed battle has no readable YouTube link
- **THEN** its name is shown as plain text, not a link
