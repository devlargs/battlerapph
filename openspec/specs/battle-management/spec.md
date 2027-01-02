# battle-management Specification

## Purpose
Defines how admins record battles (participants, winners, videos) and choose the featured battle of each month, and the rules every saved battle must meet.

## Requirements

### Requirement: Battle list
The Battles page SHALL search by name or YouTube id, filter by completeness, filter to battles with no winner yet, filter by whether a battle has a video, sort by name, by date (oldest or newest first), by verse status, by YouTube views (fewest or most first) or by update time, and show date, format, event, league, emcees (winners in green, others in red), a mark on promo battles, verse status and completeness, YouTube views and likes, picture, and when and by whom the battle was created and last updated. Each battle's name SHALL play its first YouTube video in a floating player inside the console, without opening a new tab; a battle with no readable video link SHALL show its name as plain text. The Battles page SHALL NOT mark a battle with a badge for having no video; the plain, unlinked name is the only indicator.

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
- **WHEN** an admin picks "No video yet" in the Video dropdown of the Advanced filters panel
- **THEN** only battles without a YouTube video are listed, promo battles included, and their names are shown as plain text

#### Scenario: No video yet with other filters
- **WHEN** an admin picks "No video yet" together with "No winner yet", a search or a completeness filter
- **THEN** only battles that match all of them are listed

#### Scenario: Video added while filtering
- **WHEN** an admin adds a video to a battle listed under "No video yet"
- **THEN** the battle leaves the list

#### Scenario: Clearing filters
- **WHEN** an admin clicks Clear filters with "No winner yet" on and "No video yet" picked
- **THEN** the switch turns off, the Video dropdown is empty and every battle is listed again

#### Scenario: Battle date
- **WHEN** an admin opens the Battles page
- **THEN** each battle shows the date of its event, or "N/A" when its event has no date

#### Scenario: Sort by date
- **WHEN** an admin clicks the Date column header, and clicks it again
- **THEN** the battles are listed oldest first, then newest first, across all pages, with battles whose event has no date listed last both times

#### Scenario: Sort by YouTube views
- **WHEN** an admin clicks the Youtube Views column header, and clicks it again
- **THEN** the battles are listed fewest views first (battles with no views at the top), then most views first, across all pages and within the current search and filters

#### Scenario: Promo mark
- **WHEN** the list shows a promo battle and a battle that is not promo
- **THEN** only the promo battle carries a "Promo" mark

#### Scenario: Verse status shown
- **WHEN** a battle has lines but is not published
- **THEN** its verse status reads In Progress

#### Scenario: Verses marked complete
- **WHEN** a battle's verses are marked complete
- **THEN** its row marks the verses as complete, whether or not the battle itself is complete

### Requirement: Battle form
The battle form SHALL take a name, format (default 1 on 1), event, emcees, winners chosen from those emcees, YouTube links and promo, and Complete only when updating. A new battle SHALL start as not complete. Format SHALL be set when creating and when updating. Event SHALL be required, and SHALL be set when creating and when updating. Promo SHALL be set when creating and when updating, except on a part, which follows its main battle. Winners SHALL be hidden and cleared when promo is on.

#### Scenario: Turning on promo
- **WHEN** an admin switches promo on with winners chosen
- **THEN** the winners are cleared

#### Scenario: Making an existing battle promo
- **WHEN** an admin updates a Royal Rumble that has a winner and switches promo on
- **THEN** the battle is saved as promo with no winners, and its emcees' records no longer count it

#### Scenario: Making a promo battle a real battle
- **WHEN** an admin updates a promo 1v1 battle, switches promo off and picks one winner
- **THEN** the battle is saved as non-promo with that winner, and it counts toward both emcees' records

#### Scenario: Turning promo off without winners
- **WHEN** an admin switches promo off on a 1v1 battle that is not a part and saves with no winner
- **THEN** the save fails with `battle_winner_count`

#### Scenario: Part
- **WHEN** an admin updates a battle that is a part of another battle
- **THEN** the form shows no Promo switch

#### Scenario: Moving a battle to another event
- **WHEN** an admin updates a battle saved under the wrong event, picks the right event and saves
- **THEN** the battle is saved under the new event, keeping its emcees, winners, videos, verses and judging, and it shows that event's date

#### Scenario: Format on update
- **WHEN** an admin updates a battle
- **THEN** the form shows the event picker with the battle's current event, and the format picker with the battle's current format

#### Scenario: Fixing a battle's format
- **WHEN** an admin updates a 1v1 battle that was really a three-way battle, picks 1v1v1, adds the third emcee and keeps one winner
- **THEN** the battle is saved as 1v1v1 with its three emcees and that winner, keeping its name, event, videos and verses

#### Scenario: Moving a part away from its main battle
- **WHEN** an admin moves a battle that is part 2 of another battle to a different event
- **THEN** the save fails with `battle_part_event` and the battle stays in its event

#### Scenario: Creating a battle
- **WHEN** an admin opens the Create Battle form
- **THEN** it shows no Complete switch, and the created battle is not complete

#### Scenario: Marking an existing battle complete
- **WHEN** an admin updates a battle, switches Complete on and saves
- **THEN** the battle is listed as complete

### Requirement: Participant counts per format
A saved battle SHALL have exactly 2 emcees for 1v1, 3 for 1v1v1, 4 for 2v2, 6 for 3v3, 10 for 5v5 and 5 for Royal Rumble, with no emcee repeated; otherwise the save fails with `battle_emcee_count` or `battle_emcee_duplicate`.

#### Scenario: Too few emcees
- **WHEN** a 2v2 battle is saved with 3 emcees
- **THEN** the save fails with `battle_emcee_count`

#### Scenario: Three-way battle
- **WHEN** an admin creates a 1v1v1 battle with three emcees and one of them as the winner
- **THEN** the battle is saved with its three emcees and that winner

#### Scenario: Three-way battle with two emcees
- **WHEN** a 1v1v1 battle is saved with 2 emcees
- **THEN** the save fails with `battle_emcee_count`

### Requirement: Winners
A non-promo battle SHALL have 1 winner (1v1, 1v1v1, Royal Rumble), 2 (2v2), 3 (3v3) or 5 (5v5), each one of its emcees; a promo battle SHALL have none. Violations fail with `battle_winner_count`, `battle_winner_not_emcee` or `battle_promo_winners`.

#### Scenario: Promo with a winner
- **WHEN** a promo battle is saved with a winner
- **THEN** the save fails with `battle_promo_winners`

#### Scenario: Three-way battle with two winners
- **WHEN** a non-promo 1v1v1 battle is saved with 2 winners
- **THEN** the save fails with `battle_winner_count`

### Requirement: Battle names
A battle SHALL have a non-blank name, stored trimmed, that no other battle has ignoring case and surrounding spaces; otherwise the save fails with `battle_name_required` or `battle_name_taken`.

#### Scenario: Same name in capitals
- **WHEN** a battle is saved as "LOONIE VS ABRA " while "Loonie vs Abra" exists
- **THEN** the save fails with `battle_name_taken`

### Requirement: YouTube links
A battle SHALL have at least one YouTube link unless it is saved as having no video yet. Each link SHALL start `https://www.youtube.com/watch?v=` followed by an 11-character id. Otherwise the save fails with `battle_youtube_required` or `battle_youtube_invalid`. The console SHALL rewrite links to that form and drop links it cannot read.

#### Scenario: Short link through the API
- **WHEN** a battle is saved through the API with a youtu.be link
- **THEN** the save fails with `battle_youtube_invalid`

#### Scenario: Forgotten link
- **WHEN** a battle is saved with no link and without saying it has no video yet
- **THEN** the save fails with `battle_youtube_required`

### Requirement: Partial updates
Updating a battle SHALL keep any field not sent, and SHALL replace its participants and winners in the same step.

#### Scenario: Renaming only
- **WHEN** a battle is updated with only a new name
- **THEN** its other fields stay unchanged

### Requirement: Thumbnail and counts on save
When a battle is created or its first video changes, the console SHALL set the battle's picture to that video's thumbnail. On every save with videos it SHALL store the combined views and likes when YouTube returns any.

#### Scenario: New battle
- **WHEN** an admin creates a battle with one video
- **THEN** the battle's picture is that video's thumbnail

### Requirement: Featured battle of the month
Admins SHALL be able to feature a battle for a month, defaulting to the current month in Philippine time (UTC+8) whatever the admin's own time zone. Each month has at most one featured battle; featuring another for the same month SHALL replace it.

#### Scenario: Replacing a month's feature
- **WHEN** an admin features a second battle for a month that already has one
- **THEN** the second battle is that month's feature

#### Scenario: Admin abroad
- **WHEN** an admin whose computer is set to a US time zone opens the dialog at 1 March 03:00 Philippine time
- **THEN** the month defaults to March

### Requirement: Changing a battle's format
Saving a battle with a format different from its stored one SHALL check the emcee and winner counts against the new format, and SHALL remove the battle's stored judging. A battle bound to a tournament match SHALL keep its format; changing it SHALL fail with `tournament_battle_type`. Saving a battle without changing its format SHALL keep its judging.

#### Scenario: Judging dropped with the format
- **WHEN** an admin changes a judged 2v2 battle to 1v1 with two emcees and one winner
- **THEN** the battle is saved as 1v1 with no judging

#### Scenario: Wrong emcee count for the new format
- **WHEN** an admin changes a 1v1 battle to 1v1v1 and saves with its two emcees
- **THEN** the save fails with `battle_emcee_count` and the battle stays 1v1

#### Scenario: Battle in a bracket
- **WHEN** an admin changes the format of a battle bound to a tournament match
- **THEN** the save fails with `tournament_battle_type` and the battle keeps its format

#### Scenario: Same format keeps judging
- **WHEN** an admin renames a judged battle without changing its format
- **THEN** its judging is kept

### Requirement: Event picker order
The event picker in the battle form SHALL list events by event date, newest first, both when creating and when updating a battle. Events with no date SHALL be listed last.

#### Scenario: Picking an event for a battle
- **WHEN** an admin opens the event picker while creating or updating a battle
- **THEN** the event with the latest date is listed first, and events with no date are listed last

#### Scenario: Searching in the picker
- **WHEN** an admin types part of an event name in the picker
- **THEN** the matching events are listed newest first

### Requirement: Main event switch
The battle form SHALL offer a "Set this battle as main event" switch when creating and when updating a battle, off for a new battle, except on a later part of a battle. Saving with it on SHALL make the battle its event's main event, replacing any other. Moving a battle to another event SHALL switch it off unless the admin switches it on again.

#### Scenario: Creating the main event
- **WHEN** an admin creates a battle with the switch on
- **THEN** the battle is its event's main event

#### Scenario: Switching it off
- **WHEN** an admin updates the main event battle, switches it off and saves
- **THEN** the event has no main event

#### Scenario: Moving the main event battle
- **WHEN** an admin moves a main event battle to another event without touching the switch
- **THEN** the battle is saved as not the main event, and the other event keeps its own main event

#### Scenario: Part
- **WHEN** an admin updates a battle that is a later part of another battle
- **THEN** the form shows no main event switch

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

### Requirement: Adding multiple battles
The Battles page SHALL offer only superadmins an "Add multiple" button that opens a window for creating several battles of one required event, picked once. Each battle SHALL take a format (default 1 on 1), its emcees, a winning side or Promo, a name that follows the lineup until edited, and an optional YouTube link; a battle without a link SHALL be saved as having no video yet. Every battle rule SHALL apply as in the battle form.

#### Scenario: Superadmin adds a card
- **WHEN** a superadmin picks an event, adds nine 1v1 battles, picks each winner and saves
- **THEN** nine battles exist under that event with those emcees and winners, none complete, and the window closes

#### Scenario: Admin
- **WHEN** an admin who is not a superadmin opens the Battles page
- **THEN** there is no "Add multiple" button, and Add still works

#### Scenario: Something missing
- **WHEN** a superadmin saves while the event, an emcee or a winner is missing, a link is unreadable, an emcee repeats within a battle or two battles have the same name
- **THEN** nothing is saved and each problem is shown where it is

#### Scenario: One battle fails
- **WHEN** one of several battles is refused, for example because its name is taken
- **THEN** the others are saved and leave the window, and that battle stays with the reason and can be saved again

#### Scenario: Promo battle
- **WHEN** a superadmin picks Promo instead of a winning side
- **THEN** that battle is saved as promo with no winner

### Requirement: Unsaved battles are kept
The "Add multiple" window SHALL keep the event and the battles being prepared when it is closed or another page is opened, until they are saved, removed or the console is reloaded.

#### Scenario: Closing the window
- **WHEN** a superadmin closes the window with battles in it and opens it again
- **THEN** the event and the battles are still there

### Requirement: Pasting a lineup
The "Add multiple" window SHALL turn pasted text into battles, one per line, with sides separated by "vs" and teammates by "/", "&", "," or "+". The format SHALL follow from the sides. Names SHALL be matched to emcees by alias, ignoring case, spaces and punctuation, then by other aliases. A name with no match, or more than one, SHALL be shown for the superadmin to pick the emcee. A line that is not a battle SHALL stay in the text box with a message.

#### Scenario: Names written differently
- **WHEN** a superadmin pastes "JOHNDELO vs SIRDEO"
- **THEN** a 1v1 battle is added with John Delo and SirDeo, named "John Delo vs SirDeo"

#### Scenario: Team battle
- **WHEN** a superadmin pastes "Shehyee / Smugglaz vs Loonie / Abra"
- **THEN** a 2v2 battle is added with two emcees on each side

#### Scenario: Unknown name
- **WHEN** a pasted name matches no emcee
- **THEN** the battle is added with that spot empty, showing the pasted name, and it cannot be saved until an emcee is picked or added

#### Scenario: Heading in the text
- **WHEN** the pasted text contains the line "Day One"
- **THEN** the battles are added and "Day One" stays in the text box with a message

### Requirement: Adding a missing emcee from the lineup
The "Add multiple" window SHALL show an "Add Emcee" button with the error of every pasted name that matches no emcee. The button SHALL create the emcee immediately, with the pasted name as the alias and not complete, whether or not the battles are saved later. Every battle in the list with that name SHALL then be matched to the new emcee. Only one emcee SHALL be created at a time. A name that fits several emcees SHALL say so and SHALL NOT offer the button.

#### Scenario: Emcee not in the database
- **WHEN** a superadmin pastes "NonExistentEmcee vs Loonie" and clicks "Add Emcee" under "NonExistentEmcee"
- **THEN** an emcee with the alias "NonExistentEmcee" exists, the error is gone and the spot holds that emcee

#### Scenario: Same new name in two battles
- **WHEN** two battles in the list have the same unmatched name and the superadmin adds it from one of them
- **THEN** one emcee is created and both battles are matched to it

#### Scenario: Emcee cannot be created
- **WHEN** creating the emcee is refused or the connection fails
- **THEN** the reason is shown, and the name stays unmatched with its button

#### Scenario: Added by mistake
- **WHEN** a superadmin adds an emcee and closes the window without creating the battles
- **THEN** the emcee stays until it is deleted on the Emcees page

#### Scenario: Name of several emcees
- **WHEN** a pasted name fits two emcees
- **THEN** the spot asks to pick one of them and has no "Add Emcee" button

### Requirement: Adding battles from a video playlist
The "Add multiple" window SHALL offer an "Add from video playlist" switch, off at first. While it is on, the window SHALL take a YouTube playlist link instead of a typed lineup and add its battle videos to the list in playlist order, each with its link and with the emcees, format and name read from the title. Names SHALL be matched as in a pasted lineup. Reading a playlist SHALL save nothing.

#### Scenario: Event playlist
- **WHEN** a superadmin turns the switch on and enters the link of a playlist with "Motus Battle - Nad vs Maharlika" and "Motus Battle - Artnonymous VS Mvrk Cvlizto"
- **THEN** two 1v1 battles are in the list with those emcees and their video links, no winner is picked, and nothing is saved

#### Scenario: Title with uneven sides
- **WHEN** a battle video's title fits no format, such as "2 emcees vs 1"
- **THEN** a battle is added with its name and link, and its emcees are left to pick

#### Scenario: Playlist cannot be read
- **WHEN** the text is not a playlist link, or the playlist is private or missing
- **THEN** the reason is shown at the field, the link stays, and the list does not change

#### Scenario: Switching back
- **WHEN** a superadmin turns the switch off
- **THEN** the typed lineup is offered again and the battles in the list stay

### Requirement: Playlist videos left out
A playlist video SHALL NOT be added when its title does not have the word "vs", when it is already in the list, or when a battle on the site already uses it. The window SHALL name the videos left out with the reason.

#### Scenario: Video that is not a battle
- **WHEN** the playlist also has "Motus Battle - Trailer"
- **THEN** no battle is added for it and the window names it as not a battle

#### Scenario: Battle already on the site
- **WHEN** a video of the playlist is already used by a battle on the site
- **THEN** it is not added and the window names it as already on the site

#### Scenario: Same playlist twice
- **WHEN** a superadmin enters the same playlist again while its battles are in the list
- **THEN** no battle is added a second time

### Requirement: Playing a video while adding battles
In the "Add multiple" window, a YouTube link that is entered (Enter, or leaving the field) SHALL be shown as a link instead of a text field, with a button that brings the field back to change it. Clicking the link SHALL play the video in the console's floating player, as on the Battles list, without closing the window. An entered text that is not a YouTube video link SHALL stay in the field with an error.

#### Scenario: Checking who won
- **WHEN** a superadmin pastes a battle's YouTube link, presses Enter and clicks the link that replaces the field
- **THEN** the video plays in the floating player over the window, and the winner can be picked while it plays

#### Scenario: Wrong link
- **WHEN** a superadmin clicks the button to change the link
- **THEN** the text field is back with the link in it

#### Scenario: Not a video link
- **WHEN** a superadmin enters "https://vimeo.com/123"
- **THEN** the field stays and says it is not a YouTube video link

### Requirement: Main event while adding battles
Each battle in the "Add multiple" window SHALL offer a "Main event" switch, off at first. While it is on for one battle, the other battles SHALL NOT show it. When the picked event already has a main event on the site, the window SHALL name that battle and offer no switch, except on a battle that already has it on, which SHALL say that it replaces the current one.

#### Scenario: Setting the main event
- **WHEN** a superadmin turns "Main event" on for one of ten battles and creates them
- **THEN** that battle is its event's main event, and the other nine showed no switch while it was on

#### Scenario: Changing the main event
- **WHEN** a superadmin turns the switch off or removes that battle from the list
- **THEN** every battle shows the switch again

#### Scenario: Event already has one
- **WHEN** a superadmin picks an event whose main event is already on the site
- **THEN** the window names it and no battle shows the switch

### Requirement: Created battles leave the list visibly
While the "Add multiple" window creates battles, each battle that is saved SHALL be marked "Created" in its row and SHALL then leave the list with an animation that closes its space gradually. The leaving SHALL NOT delay the creation of the next battle. The window SHALL NOT close or accept another save until every created battle has left the list. When the device asks for reduced motion, the row SHALL fade without moving.

#### Scenario: Battle is saved
- **WHEN** one of several battles is saved
- **THEN** its row shows "Created", slides out and fades, and the rows below move up smoothly

#### Scenario: Some battles are refused
- **WHEN** some battles are saved and one is refused
- **THEN** the saved ones leave the list with the animation, the refused one stays without the "Created" mark, and only then can the list be saved again

#### Scenario: Reduced motion
- **WHEN** a battle is saved on a device set to reduce motion
- **THEN** its row shows "Created" and fades without sliding, and is then removed

### Requirement: Event playlist prefilled
When "Add from video playlist" is on in the "Add multiple" battles window and the playlist field is empty, the field SHALL be filled in with the picked event's video playlist, if it has one. Nothing SHALL be read until the superadmin asks for the battles.

#### Scenario: Event with a playlist
- **WHEN** a superadmin picks an event whose playlist is "https://www.youtube.com/playlist?list=PL123" and turns on "Add from video playlist"
- **THEN** the playlist field holds that link and the list does not change

#### Scenario: Event picked after the switch
- **WHEN** the switch is on with an empty field and a superadmin then picks an event with a playlist
- **THEN** the field holds that event's playlist

#### Scenario: Link already typed
- **WHEN** the field already holds a link and the event has another playlist
- **THEN** the typed link stays

#### Scenario: Event without a playlist
- **WHEN** the picked event has no playlist
- **THEN** the field stays empty

### Requirement: Adding every missing emcee at once
While at least one name in the "Add multiple" window's list matches no emcee, the window SHALL show an "Add N new emcees" button beside the button that creates the battles, where N counts each such name once, ignoring case, spaces and punctuation. Clicking it SHALL ask for confirmation and name every emcee to be created. Confirming SHALL create each name as the "Add Emcee" button does, one at a time; cancelling SHALL create nothing. A name that fits several emcees SHALL NOT be counted. A name that cannot be created SHALL stay unmatched with its reason, and the others SHALL still be created. The button SHALL NOT be usable while battles are being created or an emcee is being added.

#### Scenario: Several new names
- **WHEN** a superadmin pastes "NewOne vs Loonie" and "NewTwo vs new one", clicks "Add 2 new emcees" and confirms
- **THEN** emcees "NewOne" and "NewTwo" exist, not complete, every spot holding those names is matched, and the button is gone

#### Scenario: Cancelled
- **WHEN** a superadmin clicks the button and cancels the confirmation
- **THEN** no emcee is created and the names stay unmatched

#### Scenario: One name refused
- **WHEN** one of three new names is refused
- **THEN** the other two are created, a message names the refused one with the reason, and the button offers to add 1 new emcee

#### Scenario: Nothing missing
- **WHEN** every name in the list matches an emcee or fits several
- **THEN** there is no button to add new emcees

### Requirement: Default order of the battle list
Until an admin picks another sort, the Battles page SHALL show the most recently updated battles first, across all pages and also while searching or filtering, with the Updated header marked as sorted. "Clear Filters" SHALL return to this order, and the order alone SHALL NOT count as an active filter.

#### Scenario: Recently updated first
- **WHEN** an admin opens the Battles page
- **THEN** the battle updated last is first, and "Clear Filters" is not shown

#### Scenario: New battle
- **WHEN** an admin creates a battle while no other sort is picked
- **THEN** the new battle is first on page 1

#### Scenario: Searching keeps the order
- **WHEN** an admin searches the Battles page without picking a sort
- **THEN** the matching battles are listed most recently updated first

#### Scenario: Returning to the default order
- **WHEN** an admin sorts the Battles page by name and clicks "Clear Filters"
- **THEN** the most recently updated battles are first again

#### Scenario: Refreshed view counts
- **WHEN** only a battle's stored YouTube views are refreshed
- **THEN** the battle keeps its place in the default order

### Requirement: Filtering battles by verse status
The Battles page SHALL offer one "Verse status" dropdown in its "Advanced filters" panel with the options Empty, In Progress and Published, of which an admin can pick several. The list SHALL show battles with any picked status, or every status when none is picked. The panel SHALL stay open while picking. The dropdown SHALL combine with the search and every other filter, and "Clear Filters" SHALL empty it.

#### Scenario: One status
- **WHEN** an admin picks "Empty" in the Verse status dropdown
- **THEN** only battles with status Empty are listed, from page 1, and the Advanced filters button shows the number 1

#### Scenario: Several statuses
- **WHEN** an admin picks "Empty" and "In Progress"
- **THEN** battles with either status are listed, no Published battle is, and the button shows the number 1

#### Scenario: Removing a status
- **WHEN** an admin with "Empty" and "In Progress" picked removes "In Progress"
- **THEN** only battles with status Empty are listed

#### Scenario: Status changes while filtered
- **WHEN** an admin viewing only In Progress battles publishes one
- **THEN** the list is fetched again and the battle leaves it

#### Scenario: Clearing
- **WHEN** an admin clicks "Clear Filters" with statuses picked
- **THEN** the dropdown is empty and battles of every status are listed

### Requirement: Filtering battles by verse completeness
The Battles page SHALL offer a "Verses" dropdown in its "Advanced filters" panel with the options Complete and Incomplete, of which one can be picked, that filters by whether a battle's verses are marked complete. The All/Complete/Incomplete control in the header SHALL filter by the battle's own completeness only. The two SHALL combine, and "Clear Filters" SHALL reset both.

#### Scenario: Complete battles with unfinished verses
- **WHEN** an admin picks "Complete" in the header and "Incomplete" in the Verses dropdown
- **THEN** only battles marked complete whose verses are marked incomplete are listed, from page 1

#### Scenario: Together with a status
- **WHEN** an admin picks "Incomplete" in the Verses dropdown and the verse status "Published"
- **THEN** only published battles whose verses are marked incomplete are listed

#### Scenario: Nothing picked
- **WHEN** the Verses dropdown is empty
- **THEN** battles are listed whether or not their verses are marked complete

### Requirement: Filtering battles by video
The Battles page SHALL offer a "Video" dropdown in its "Advanced filters" panel with the options Has video and No video yet, of which one can be picked, promo battles included in both. Picking SHALL return the list to page 1. It SHALL combine with the search and every other filter, and "Clear Filters" SHALL empty it.

#### Scenario: Empty transcripts with a video
- **WHEN** an admin picks the verse status "Empty" and "Has video"
- **THEN** only Empty battles with a YouTube video are listed, from page 1, and the Advanced filters button shows the number 2

#### Scenario: Switching the option
- **WHEN** an admin with "Has video" picked picks "No video yet"
- **THEN** only battles without a YouTube video are listed and the button still counts the dropdown once

#### Scenario: Emptying it
- **WHEN** an admin empties the Video dropdown
- **THEN** battles with and without a video are listed

### Requirement: Most Viewed switch on the Battles page
The Battles page SHALL offer a "Most Viewed" switch in its "Advanced filters" panel that orders the list by YouTube views, highest first, across all pages, and returns to page 1. Turning it off SHALL return the list to its default order. It SHALL be on exactly while the list has that order, however it was chosen. It SHALL combine with the search and the other filters, and "Clear Filters" SHALL turn it off.

#### Scenario: Turning it on
- **WHEN** an admin turns on "Most Viewed"
- **THEN** the most viewed battle is first, from page 1, the Youtube Views header is marked as sorted and "Clear Filters" is shown

#### Scenario: Turning it off
- **WHEN** an admin turns "Most Viewed" off
- **THEN** the most recently updated battles are first again

#### Scenario: Together with a status
- **WHEN** an admin picks the verse status "Empty" and turns on "Most Viewed"
- **THEN** only Empty battles are listed, most viewed first, and the button shows the number 2

#### Scenario: Picking another sort
- **WHEN** an admin with "Most Viewed" on sorts by another column
- **THEN** the switch is off

### Requirement: Former Verses address
The admin console SHALL have one list of battles, on the Battles page, and its menu SHALL NOT list a separate Verses page. Opening the former address `/admin/verses` SHALL lead to the Battles page. Leaving the verse editor SHALL return to the Battles page.

#### Scenario: Old bookmark
- **WHEN** a signed-in admin opens `/admin/verses`
- **THEN** the Battles page opens, and the browser's Back button does not return to the old address

#### Scenario: Leaving the editor
- **WHEN** an admin clicks "Back to battles" or Close in the verse editor
- **THEN** the Battles page opens

### Requirement: Battle row buttons
Each row of the Battles page SHALL show its actions as buttons, without a menu, in a group named after its battle for assistive technology: Verses, Update, Judging, Publish or Unpublish, Feature and Delete. On a promo battle, Judging SHALL stay in place but be disabled and say why. Empty battles SHALL have no Publish or Unpublish. "Verses" SHALL be the only way to edit verses from the list. The row SHALL NOT offer marking the verses complete.

#### Scenario: One way to edit verses
- **WHEN** an admin clicks "Verses" on a battle
- **THEN** the verse editor page for that battle opens

#### Scenario: Battle in progress
- **WHEN** an admin looks at the row of a battle that is In Progress and not promo
- **THEN** it shows Verses, Update, Judging, Publish, Feature and Delete, and no "More"

#### Scenario: Empty promo battle
- **WHEN** an admin looks at the row of an Empty promo battle
- **THEN** it shows Judging disabled, and no Publish

#### Scenario: Buttons line up
- **WHEN** an admin compares the rows of a promo battle and a battle that is not promo, both In Progress
- **THEN** both show the same buttons in the same order, and only the promo battle's Judging is disabled

#### Scenario: Publishing from the row
- **WHEN** an admin clicks Publish
- **THEN** nothing is published until the admin confirms

#### Scenario: Narrow Actions column
- **WHEN** an admin has made the Actions column narrower than its buttons
- **THEN** the buttons continue on the next line and none is cut off

### Requirement: Battle row button colours
Each action of a battle's row SHALL have its own colour: Verses blue, Update yellow, Judging cyan, Publish green, Unpublish gray, Feature purple and Delete red.

#### Scenario: Telling actions apart
- **WHEN** an admin looks at the row of a battle in progress
- **THEN** Publish is green, Feature is purple, Delete is red, and no two actions share a colour
