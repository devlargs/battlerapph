# battle-management Delta

## MODIFIED Requirements

### Requirement: Battle list
The Battles page SHALL search by name or YouTube id, filter by completeness, filter to battles with no winner yet, filter to battles with no video yet, sort by name, by date (oldest or newest first) or by YouTube views (fewest or most first), and show date, format, event, league, emcees (winners in green, others in red), promo, YouTube views and likes and picture. Each battle's name SHALL play its first YouTube video in a floating player inside the console, without opening a new tab; a battle with no readable video link SHALL show its name as plain text.

#### Scenario: Search by video id
- **WHEN** an admin searches a battle's YouTube id
- **THEN** that battle is listed

#### Scenario: Name opens the video
- **WHEN** an admin clicks a battle's name in the list
- **THEN** the battle's first YouTube video plays in a floating player inside the console, no new browser tab opens, and the Battles page stays usable behind the player

#### Scenario: Another name replaces the video
- **WHEN** the floating player is showing a battle's video and the admin clicks another battle's name
- **THEN** the same player switches to the other battle's video and no second player appears

#### Scenario: Closing the player
- **WHEN** the admin closes the floating player
- **THEN** the video stops and the player disappears

#### Scenario: Battle without a video link
- **WHEN** a listed battle has no readable YouTube link
- **THEN** its name is shown as plain text, not a link

#### Scenario: No winner yet
- **WHEN** an admin turns on "No winner yet"
- **THEN** only battles that are not promo and have no winner recorded are listed, and promo battles and battles with a winner are hidden

#### Scenario: No winner yet with a decided main battle
- **WHEN** an admin turns on "No winner yet" and a part's main battle has a winner recorded
- **THEN** the part is hidden along with its main battle

#### Scenario: No winner yet with an undecided main battle
- **WHEN** an admin turns on "No winner yet" and a part's main battle has no winner recorded
- **THEN** both the main battle and the part are listed

#### Scenario: No video yet
- **WHEN** an admin turns on "No video yet" in the Advanced filters panel
- **THEN** only battles without a YouTube video are listed, promo battles included, and every one of them is marked "No video yet"

#### Scenario: No video yet with other filters
- **WHEN** an admin turns on "No video yet" together with "No winner yet", a search or a completeness filter
- **THEN** only battles that match all of them are listed

#### Scenario: Video added while filtering
- **WHEN** an admin adds a video to a battle listed under "No video yet"
- **THEN** the battle leaves the list

#### Scenario: Clearing filters
- **WHEN** an admin clicks Clear filters with "No winner yet" or "No video yet" on
- **THEN** the toggles turn off and every battle is listed again

#### Scenario: Battle date
- **WHEN** an admin opens the Battles page
- **THEN** each battle shows the date of its event, or "N/A" when its event has no date

#### Scenario: Sort by date
- **WHEN** an admin clicks the Date column header, and clicks it again
- **THEN** the battles are listed oldest first, then newest first, across all pages, with battles whose event has no date listed last both times

#### Scenario: Sort by YouTube views
- **WHEN** an admin clicks the Youtube Views column header, and clicks it again
- **THEN** the battles are listed fewest views first (battles with no views at the top), then most views first, across all pages and within the current search and filters
