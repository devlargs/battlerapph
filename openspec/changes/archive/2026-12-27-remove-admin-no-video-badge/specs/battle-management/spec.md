## MODIFIED Requirements

### Requirement: Battle list
The Battles page SHALL search by name or YouTube id, filter by completeness, filter to battles with no winner yet, filter to battles with no video yet, sort by name, by date (oldest or newest first) or by YouTube views (fewest or most first), and show date, format, event, league, emcees (winners in green, others in red), promo, YouTube views and likes and picture. Each battle's name SHALL play its first YouTube video in a floating player inside the console, without opening a new tab; a battle with no readable video link SHALL show its name as plain text. The Battles page SHALL NOT mark a battle with a badge for having no video; the plain, unlinked name is the only indicator.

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
- **THEN** its name is shown as plain text, not a link, and no "No video yet" badge is shown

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
- **THEN** only battles without a YouTube video are listed, promo battles included, and their names are shown as plain text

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

## MODIFIED Requirements

### Requirement: Battle with no video yet
The battle form SHALL offer a "No YouTube video yet" switch when creating and when updating a battle, off for a new battle and on for a battle that has no link. While it is on, the form SHALL NOT show or require YouTube links, and saving SHALL store the battle without any. All other rules, winners included, SHALL stay the same. Removing a battle's links SHALL also remove its views, likes, counted date and picture. The Battles list SHALL show a battle without a link as plain, unlinked text, with no "No video yet" badge.

#### Scenario: Decided battle, video not released
- **WHEN** an admin creates a 1v1 battle with a winner and "No YouTube video yet" on
- **THEN** the battle is saved with its winner and no video, it counts toward both emcees' records, and its name is shown as plain text in the Battles list

#### Scenario: Video released
- **WHEN** an admin updates that battle, switches "No YouTube video yet" off, adds the link and saves
- **THEN** the battle has the video, its thumbnail as picture and its views, and its name becomes a link to the video

#### Scenario: Switched off without a link
- **WHEN** an admin switches it off and saves without a link
- **THEN** the form asks for at least one link and nothing is saved

#### Scenario: Editing something else
- **WHEN** an admin renames a battle that has no video yet
- **THEN** the battle is saved with the new name and still has no video

#### Scenario: Wrong video removed
- **WHEN** an admin switches it on for a battle that has a video and saves
- **THEN** the battle has no link, picture, views or likes
