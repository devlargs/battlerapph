# Spec Delta

## ADDED Requirements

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

### Requirement: Battle row actions
Each row of the Battles page SHALL show "Edit verses" and "Update", and a "More" menu, named after its battle for assistive technology, with Judging, Publish or Unpublish, marking the verses complete or incomplete, Feature and Delete. Judging SHALL be left out for promo battles, and Publish and Unpublish for Empty ones. "Edit verses" SHALL be the only way to edit a battle's verses from the list. Choosing a menu action SHALL keep its confirmation or window.

#### Scenario: One way to edit verses
- **WHEN** an admin clicks "Edit verses" on a battle
- **THEN** the verse editor page for that battle opens

#### Scenario: Battle in progress
- **WHEN** an admin opens "More" on a battle that is In Progress and not promo
- **THEN** it offers Judging, Publish, marking the verses complete or incomplete, Feature and Delete

#### Scenario: Empty promo battle
- **WHEN** an admin opens "More" on an Empty promo battle
- **THEN** it offers neither Judging nor Publish

#### Scenario: Publishing from the menu
- **WHEN** an admin picks Publish in the menu
- **THEN** nothing is published until the admin confirms

#### Scenario: Keyboard
- **WHEN** an admin focuses "More" and opens it with the keyboard
- **THEN** the arrow keys move between the actions, and Escape closes the menu and returns focus to "More"

### Requirement: Former Verses address
The admin console SHALL have one list of battles, on the Battles page, and its menu SHALL NOT list a separate Verses page. Opening the former address `/admin/verses` SHALL lead to the Battles page. Leaving the verse editor SHALL return to the Battles page.

#### Scenario: Old bookmark
- **WHEN** a signed-in admin opens `/admin/verses`
- **THEN** the Battles page opens, and the browser's Back button does not return to the old address

#### Scenario: Leaving the editor
- **WHEN** an admin clicks "Back to battles" or Cancel in the verse editor
- **THEN** the Battles page opens

## MODIFIED Requirements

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
