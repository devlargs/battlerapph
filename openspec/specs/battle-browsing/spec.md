# battle-browsing Specification

## Purpose
Defines the `/battles` list where visitors find battles by text, sort them and page through results.

## Requirements

### Requirement: Battle list parameters
`/battles` SHALL read `q` (text, default empty), `page` (whole number from 1, default 1) and `sort` (`highest_viewed` default, or `recent`; anything else means `highest_viewed`) from the URL, and show 24 battles per page.

#### Scenario: Unknown sort value
- **WHEN** a visitor opens `/battles?sort=oldest`
- **THEN** battles are sorted by most viewed

### Requirement: Filter box
Typing in the filter box SHALL update `q` after 300 ms and return to page 1.

#### Scenario: Typing a filter
- **WHEN** a visitor types an emcee alias on page 3
- **THEN** the list shows matching battles from page 1

### Requirement: Matching and ranking
Battles SHALL match on battle name, slug, YouTube id, hashtag, participant alias, close spellings of name or alias, or verse text, and better matches SHALL rank before weaker ones. Within a rank, `highest_viewed` orders by YouTube views and `recent` by the battle's event date, newest first, with battles whose event has no date listed after dated ones and battles on the same date ordered by YouTube views. Editing a battle SHALL NOT change its place in the `recent` order.

#### Scenario: Searching by emcee
- **WHEN** a visitor searches for an emcee's alias
- **THEN** battles featuring that emcee are listed before battles that only mention the alias in their lyrics

#### Scenario: Most recent follows the event date
- **WHEN** a visitor sorts by "Most recent" and a battle from an older event was edited after a battle from a newer event
- **THEN** the battle from the newer event is listed first

### Requirement: Sort choice
Visitors SHALL be able to choose "Most viewed" or "Most recent"; changing it SHALL return to page 1.

#### Scenario: Switching sort
- **WHEN** a visitor picks "Most recent"
- **THEN** the URL sort becomes `recent` and page 1 is shown

### Requirement: Battle cards
Each result SHALL show the video thumbnail, the format (1v1, 2v2, 3v3, 5v5 or Royal Rumble), view count, league and event linking to the event, the battle name with the query highlighted, and up to two emcees.

#### Scenario: Card links to event
- **WHEN** a visitor clicks the league and event label on a card
- **THEN** the event page opens

### Requirement: Empty and error states
With no query and no results the list SHALL say "No battles yet"; with a query and no results it SHALL say "No battles match" the query and offer "Clear filter"; on failure it SHALL say "Could not load battles".

#### Scenario: No matches
- **WHEN** the filter matches no battle
- **THEN** the empty message and a "Clear filter" button are shown

### Requirement: Pagination
When results span more than one page the list SHALL show Prev and Next controls with the current and total page count.

#### Scenario: Single page
- **WHEN** all results fit on one page
- **THEN** no pagination controls are shown

### Requirement: Verse text matching
A battle SHALL match on verse text when the trimmed query has at least 3 characters and every query word is the start of some word in the battle's lyrics or speaker names. The words do not have to be in the same line. Queries shorter than 3 characters SHALL NOT match on verse text.

#### Scenario: Matching on lyrics
- **WHEN** a visitor searches `entab` and a battle's lyrics contain `entablado`
- **THEN** that battle is listed even though its name and participants do not match

#### Scenario: Words from different lines
- **WHEN** a visitor searches `ulan payong` and a battle has `ulan` in one line and `payong` in another
- **THEN** that battle matches on verse text

#### Scenario: Short query skips lyrics
- **WHEN** a visitor searches `en`
- **THEN** battles are matched on name, slug, hashtags, participants and close spellings only

### Requirement: Top three layout
When the first page is shown without a search and has at least four battles, the top three SHALL be shown larger than the rest. Each SHALL show its rank on the corner of its thumbnail, then one line with the format, league and event, then the battle name, then its view count. The first SHALL also show its emcees. Nothing in a top-three card SHALL be pushed to a far corner away from the rest of its details.

#### Scenario: Rank on the thumbnail
- **WHEN** a visitor opens the battles page sorted by most viewed
- **THEN** the numbers 1, 2 and 3 appear on the corners of the top three thumbnails

#### Scenario: Details read top to bottom
- **WHEN** a visitor looks at the first battle's card
- **THEN** the format, league and event line, the name, the emcees and the view count appear in one stack beside the thumbnail, in that order
