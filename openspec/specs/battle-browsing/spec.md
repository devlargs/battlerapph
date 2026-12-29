# battle-browsing Specification

## Purpose
Defines the `/battles` list where visitors find battles by text, sort them and page through results.

## Requirements

### Requirement: Battle list parameters
`/battles` SHALL read `q` (text, default empty), `page` (whole number from 1, default 1), `sort` (`highest_viewed` default, or `recent`; anything else means `highest_viewed`), `league` (a league id, default none) and `year` (four digits, default none) from the URL, and show 24 battles per page. When `year` is set the year page SHALL be shown and the other settings SHALL be dropped from the address.

#### Scenario: Unknown sort value
- **WHEN** a visitor opens `/battles?sort=oldest`
- **THEN** battles are sorted by most viewed

#### Scenario: Year with other settings
- **WHEN** a visitor opens `/battles?year=2019&page=3`
- **THEN** the address becomes `/battles?year=2019` and the year page is shown

### Requirement: Filter box
Typing in the filter box SHALL update `q` after 300 ms and return to page 1.

#### Scenario: Typing a filter
- **WHEN** a visitor types an emcee alias on page 3
- **THEN** the list shows matching battles from page 1

### Requirement: Matching and ranking
Battles SHALL match on battle name, slug, YouTube id, hashtag, participant alias, or close spellings of name or alias, and better matches SHALL rank before weaker ones. A battle whose participants are all named in the query SHALL rank before every other battle, whatever the order of the names and whatever other words the query has; among those, the one with more of the query in its participants' aliases SHALL come first. After them SHALL come battles whose name and aliases hold every word typed, then battles close in spelling to every side of a "vs" in the query. Words that only describe what is wanted ("lyrics", "verses", "transcript", "FlipTop", "rap battle") SHALL NOT keep a battle from matching, unless nothing else was typed. A battle SHALL NOT match only because its lyrics or speaker names contain the query. Within a rank, `highest_viewed` orders by YouTube views and `recent` by the battle's event date, newest first, with battles whose event has no date listed after dated ones and battles on the same date ordered by YouTube views. Editing a battle SHALL NOT change its place in the `recent` order.

#### Scenario: Searching by emcee
- **WHEN** a visitor searches for an emcee's alias
- **THEN** battles featuring that emcee are listed

#### Scenario: Emcees in the other order
- **WHEN** a visitor searches "Tipsy D vs Loonie" and the battle is named "Loonie vs Tipsy D"
- **THEN** that battle is listed first

#### Scenario: Asking for the verses
- **WHEN** a visitor searches "Loonie vs Tipsy D verses" or "fliptop loonie vs tipsy d lyrics"
- **THEN** "Loonie vs Tipsy D" is listed first

#### Scenario: Two-on-two
- **WHEN** a visitor searches "Tipsy D Third D vs Loonie Abra lyrics"
- **THEN** "Loonie/Abra vs Tipsy D/Third D" is listed before "Loonie vs Tipsy D"

#### Scenario: Misspelled emcee
- **WHEN** a visitor searches "Tipsee D vs Loonie"
- **THEN** "Loonie vs Tipsy D" is listed before Loonie's battles against others

#### Scenario: Emcee's lyrics
- **WHEN** a visitor searches "loonie lyrics"
- **THEN** Loonie's battles are listed

#### Scenario: Alias mentioned only in lyrics
- **WHEN** a visitor searches `skarm` and a battle without sKarm has a line mentioning sKarm
- **THEN** that battle is not listed

#### Scenario: Most recent follows the event date
- **WHEN** a visitor sorts by "Most recent" and a battle from an older event was edited after a battle from a newer event
- **THEN** the battle from the newer event is listed first

### Requirement: Sort choice
Visitors SHALL be able to choose "Most viewed" or "Most recent" through links that keep the search text and the league; changing it SHALL return to page 1.

#### Scenario: Switching sort
- **WHEN** a visitor picks "Most recent"
- **THEN** the URL sort becomes `recent` and page 1 is shown

#### Scenario: Sort without scripts
- **WHEN** a crawler reads the server's HTML of `/battles`
- **THEN** it finds a link to `/battles?sort=recent`

### Requirement: Battle cards
Each result SHALL show the video thumbnail, the format (1v1, 2v2, 3v3, 5v5 or Royal Rumble), view count, the league linking to its league page, the event linking to the event, the battle name with the query highlighted, and up to two emcees.

#### Scenario: Card links to event
- **WHEN** a visitor clicks the event name on a card
- **THEN** the event page opens

#### Scenario: Card links to league
- **WHEN** a visitor clicks the league name on a card
- **THEN** the league's page opens

### Requirement: Empty and error states
With no query, no league and no results the list SHALL say "No battles yet"; with a query and no results it SHALL say "No battles match" the query, with only a league and no results it SHALL say "No battles from this league", and both SHALL offer "Clear filter", which removes the query and the league; on failure it SHALL say "Could not load battles".

#### Scenario: No matches
- **WHEN** the filter matches no battle
- **THEN** the empty message and a "Clear filter" button are shown

### Requirement: Pagination
When results span more than one page the list SHALL show Prev and Next, and numbered links to the first page, the last page and the pages next to the current one, with the current page marked. When that leaves pages out, an "All pages" control SHALL open to a link to every page. Every link SHALL be present in the server's HTML.

#### Scenario: Single page
- **WHEN** all results fit on one page
- **THEN** no pagination controls are shown

#### Scenario: Middle page
- **WHEN** a visitor is on page 30 of 57
- **THEN** links to pages 1, 29, 31 and 57 are shown and 30 is marked as the current page

#### Scenario: Any page from the first
- **WHEN** a visitor on page 1 of 57 opens "All pages"
- **THEN** a link to each of the 57 pages is shown

### Requirement: Top three layout
When the first page is shown without a search and has at least four battles, the top three SHALL be shown larger than the rest. Each SHALL show its rank on the corner of its thumbnail, then one line with the format, league and event, then the battle name, then its view count. The first SHALL also show its emcees. Nothing in a top-three card SHALL be pushed to a far corner away from the rest of its details.

#### Scenario: Rank on the thumbnail
- **WHEN** a visitor opens the battles page sorted by most viewed
- **THEN** the numbers 1, 2 and 3 appear on the corners of the top three thumbnails

#### Scenario: Details read top to bottom
- **WHEN** a visitor looks at the first battle's card
- **THEN** the format, league and event line, the name, the emcees and the view count appear in one stack beside the thumbnail, in that order

### Requirement: Battles by year
The battles list SHALL link, when not searching, to one page per year that has battles, newest first, each with its number of battles. A year page SHALL list every battle whose event was held that year, grouped under its event with the event's date, newest event first, and link to every other year.

#### Scenario: Year page
- **WHEN** a visitor opens the 2019 page and 113 battles were held that year
- **THEN** all 113 battles are listed on one page, each linking to its battle, under events that link to their event

#### Scenario: Moving between years
- **WHEN** a visitor on the 2019 page picks 2018
- **THEN** the battles of 2018 are listed

### Requirement: Battles without a video in lists
Every list of battles on the website, other than `/battles` sorted by most recent, SHALL keep a battle that has no video yet, with a placeholder where its thumbnail would be, and SHALL NOT show it with 0 views. The battles list, search box, league page, event page and emcee battle history SHALL say "No video yet" in place of the view count; the year page and the "More from <emcee>" lists MAY leave the count out.

#### Scenario: Battle list
- **WHEN** a visitor finds a battle that has no video yet in the battles list
- **THEN** its row says "No video yet" and shows no view count

#### Scenario: Battle with an uncounted video
- **WHEN** a listed battle has a video whose views were never counted
- **THEN** its row in the battles list does not say "No video yet"

### Requirement: Battle league filter
`/battles` SHALL offer a dropdown of every league. Picking one SHALL list only battles from that league's events, keep the query and the sort, and return to page 1. Page links SHALL keep the league. The address SHALL carry the league's slug.

#### Scenario: Picking a league
- **WHEN** a visitor on page 3 picks Motus in the league dropdown
- **THEN** page 1 of the battles from Motus events is listed and the address carries `league=motus`

#### Scenario: Filtered list as first served
- **WHEN** a visitor opens `/battles?league=motus`
- **THEN** the served page lists the Motus battles and their total

### Requirement: Most recent lists only battles with a video
`/battles` sorted by "Most recent" SHALL list only battles that have a video, and SHALL NOT count battles without one in its total or pages. The query and the league filter SHALL still apply.

#### Scenario: Newest event has no videos yet
- **WHEN** a visitor sorts `/battles` by "Most recent" and the newest event's battles have no video yet
- **THEN** those battles are not listed or counted, and the list starts with the newest battle that has a video

#### Scenario: Most viewed keeps them
- **WHEN** a visitor sorts `/battles` by "Most viewed"
- **THEN** battles without a video are still listed with "No video yet"
