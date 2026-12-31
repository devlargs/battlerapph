# upload-watch Specification

## Purpose

Watches the FlipTop and Motus Battle YouTube channels for new battle uploads and lists in the admin console the ones that are not on the site yet, so admins do not miss a battle.

## Requirements

### Requirement: Uploads are checked every hour
The system SHALL check the watched channels' recent uploads every hour and SHALL also allow a check to be started by hand. The watched channels SHALL be FlipTop (`@fliptopbattles`) and Motus Battle (`@motusbattle`).

#### Scenario: Scheduled check
- **WHEN** an hour has passed since the last check
- **THEN** the recent uploads of FlipTop and Motus Battle are read again

#### Scenario: Started by hand
- **WHEN** the owner starts the check from GitHub Actions
- **THEN** it runs at once with the same result as a scheduled run

### Requirement: Only battle titles are kept
An upload SHALL be kept only when its title contains the word "vs" or "vs." on its own, in any letter case. Other uploads, such as sound checks and event teasers, SHALL be ignored.

#### Scenario: Battle upload
- **WHEN** the channel posts "FlipTop - Zaito vs K-Ram"
- **THEN** the upload is kept

#### Scenario: Motus Battle upload
- **WHEN** Motus Battle posts "Motus Battle - SIEGE vs DAVE DENVER | Pedestal 5 Finals"
- **THEN** the upload is kept

#### Scenario: Not a battle
- **WHEN** the channel posts "FlipTop Sound Check - Keelan | Isabuhay 2026 Finals"
- **THEN** it is not kept

#### Scenario: Word, not letters
- **WHEN** a title contains "Canvas" but not "vs" on its own
- **THEN** it is not kept

### Requirement: Each upload is stored once
A kept upload SHALL be stored once, by its YouTube video id, with its title, channel, publish time, thumbnail and the time it was first found. Running the check again SHALL NOT duplicate it or undo an admin's dismissal.

#### Scenario: Second run
- **WHEN** the check runs twice and the same upload is in the feed both times
- **THEN** it is stored once and keeps its first-found time

#### Scenario: Dismissed upload seen again
- **WHEN** an admin dismissed an upload and the next check sees it again
- **THEN** it stays dismissed

### Requirement: A failed check changes nothing
If a channel's uploads cannot be read, the check SHALL fail without changing that channel's stored uploads, SHALL still store what it finds on the other channels, and the failure SHALL be reported like other failed workflows.

#### Scenario: YouTube down
- **WHEN** YouTube answers every request with an error
- **THEN** no upload is added or changed and the run is marked failed

#### Scenario: One channel fails
- **WHEN** the Motus Battle uploads cannot be read but the FlipTop ones can
- **THEN** new FlipTop battles are stored and the run is marked failed

### Requirement: Uploads are visible only to admins
Stored uploads SHALL be readable only by admins and superadmins. Only admins and superadmins SHALL be able to dismiss or restore one. Only the check, called with the project's secret key, SHALL be able to add uploads.

#### Scenario: Signed-in user
- **WHEN** a user with role user reads uploads
- **THEN** none are returned

#### Scenario: Admin tries to add one
- **WHEN** an admin tries to insert an upload directly
- **THEN** it is refused

### Requirement: New Uploads page
The admin console SHALL have a New Uploads page that lists, newest published first, the kept uploads that are not dismissed and are not used by any battle. Each row shows the thumbnail, title, channel, publish date and when it was found. A plain click on the title SHALL play the upload in the console's floating video window without leaving the page; playing another upload SHALL replace the video. The title SHALL still link to the video on YouTube, so a middle-click or a click with a modifier key opens YouTube instead. The nav item SHALL show how many are listed.

#### Scenario: Missed battle listed
- **WHEN** "FlipTop - CripLi vs Sayadd" was found and no battle uses its video
- **THEN** it is listed on New Uploads and counted in the nav item

#### Scenario: Nothing waiting
- **WHEN** every kept upload is already a battle or dismissed
- **THEN** the page says there are no new uploads and the nav item shows no count

#### Scenario: Title plays in the floating window
- **WHEN** an admin clicks the title of an upload on New Uploads
- **THEN** the upload plays in the floating video window, titled with the upload's title, and the admin stays on New Uploads

#### Scenario: Modified click opens YouTube
- **WHEN** an admin Ctrl-clicks or middle-clicks an upload's title
- **THEN** the browser follows the YouTube link and the floating window does not open

### Requirement: An added battle leaves the list
An upload SHALL stop being listed as soon as a battle uses its video, either as the battle's YouTube video or as one of its video URLs, with no step by the admin.

#### Scenario: Battle created elsewhere
- **WHEN** an admin creates a battle on the Battles page with the upload's video URL
- **THEN** the upload no longer appears on New Uploads

### Requirement: Adding a battle from an upload
"Add battle" on an upload SHALL open the battle create form with the video URL filled in and the name filled in from the title, with the channel prefix (such as "FlipTop - " or "Motus Battle - ") and any trailing event part after "|" or "@" removed. Saving the form SHALL create the battle, and the upload SHALL then leave the list.

#### Scenario: Prefilled form
- **WHEN** an admin clicks "Add battle" on "FlipTop - Shehyee vs Keelan @ Isabuhay 2026 Semifinals"
- **THEN** the create form opens with name "Shehyee vs Keelan" and that video's URL

#### Scenario: Motus Battle title
- **WHEN** an admin clicks "Add battle" on "Motus Battle - SIEGE vs DAVE DENVER | Pedestal 5 Finals"
- **THEN** the create form opens with name "SIEGE vs DAVE DENVER" and that video's URL

#### Scenario: Form closed without saving
- **WHEN** the admin closes the prefilled form without saving
- **THEN** the upload is still listed

### Requirement: Dismissing and restoring
An admin SHALL be able to dismiss an upload so it leaves the list, show dismissed uploads with a switch, and restore a dismissed one back to the list.

#### Scenario: Dismiss
- **WHEN** an admin dismisses an upload that is not a battle to add
- **THEN** it leaves the list and the nav count drops by one

#### Scenario: Restore
- **WHEN** an admin turns on "Show dismissed" and restores an upload
- **THEN** it is listed again
