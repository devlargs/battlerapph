## ADDED Requirements

### Requirement: Battle with no video yet
The battle form SHALL offer a "No YouTube video yet" switch when creating and when updating a battle, off for a new battle and on for a battle that has no link. While it is on, the form SHALL NOT show or require YouTube links, and saving SHALL store the battle without any. All other rules, winners included, SHALL stay the same. Removing a battle's links SHALL also remove its views, likes, counted date and picture. The Battles list SHALL mark a battle without a link "No video yet".

#### Scenario: Decided battle, video not released
- **WHEN** an admin creates a 1v1 battle with a winner and "No YouTube video yet" on
- **THEN** the battle is saved with its winner and no video, it counts toward both emcees' records, and the Battles list marks it "No video yet"

#### Scenario: Video released
- **WHEN** an admin updates that battle, switches "No YouTube video yet" off, adds the link and saves
- **THEN** the battle has the video, its thumbnail as picture and its views, and the mark is gone

#### Scenario: Switched off without a link
- **WHEN** an admin switches it off and saves without a link
- **THEN** the form asks for at least one link and nothing is saved

#### Scenario: Editing something else
- **WHEN** an admin renames a battle that has no video yet
- **THEN** the battle is saved with the new name and still has no video

#### Scenario: Wrong video removed
- **WHEN** an admin switches it on for a battle that has a video and saves
- **THEN** the battle has no link, picture, views or likes

## MODIFIED Requirements

### Requirement: YouTube links
A battle SHALL have at least one YouTube link unless it is saved as having no video yet. Each link SHALL start `https://www.youtube.com/watch?v=` followed by an 11-character id. Otherwise the save fails with `battle_youtube_required` or `battle_youtube_invalid`. The console SHALL rewrite links to that form and drop links it cannot read.

#### Scenario: Short link through the API
- **WHEN** a battle is saved through the API with a youtu.be link
- **THEN** the save fails with `battle_youtube_invalid`

#### Scenario: Forgotten link
- **WHEN** a battle is saved with no link and without saying it has no video yet
- **THEN** the save fails with `battle_youtube_required`
