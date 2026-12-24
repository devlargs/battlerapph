# home-page Specification

## Purpose
Defines the home page: this month's featured battle, site counts and short previews of recent battles, emcees, events and venues.

## Requirements

### Requirement: Featured battle of the month
The home page SHALL show the battle featured for the current month in Philippine time (UTC+8), with league, matchup, a play link and views, or "No featured battle this month" when none is set.

#### Scenario: No feature set
- **WHEN** no battle is featured for the current month
- **THEN** the home page says "No featured battle this month"

#### Scenario: First hours of a new month
- **WHEN** it is 1 March 03:00 in the Philippines (still 28 February in UTC) and both months have a featured battle
- **THEN** the home page shows March's featured battle

### Requirement: Site counts
The home page SHALL show the total number of battles, emcees, events and venues in the database, counting promo and incomplete records too.

#### Scenario: Counts shown
- **WHEN** a visitor opens the home page
- **THEN** the four totals are shown

#### Scenario: Promo battle counted
- **WHEN** a promo battle is added
- **THEN** the battle total goes up by one

### Requirement: Other previews
The home page SHALL also show the 8 most-watched battles, up to 16 emcees with pictures, the 3 latest events, the most-used venues, and a "Search everything" prompt.

#### Scenario: Most watched
- **WHEN** a visitor opens the home page
- **THEN** "Most watched" lists the 8 battles with the most views

### Requirement: Emcee name ticker
The home page SHALL show a scrolling strip of emcee names below the featured battle. The names SHALL be a random sample of up to 24 emcees drawn from all emcees, picked again on every visit, so any emcee can appear regardless of where their name falls alphabetically. The strip SHALL be hidden when fewer than 7 names are available or the names cannot be loaded, without affecting the rest of the page.

#### Scenario: Names from across the alphabet
- **WHEN** the roster has emcees whose names start with many different letters and a visitor opens the home page
- **THEN** the ticker's names are not limited to one alphabetical range

#### Scenario: New visit, new names
- **WHEN** a visitor reloads the home page
- **THEN** the ticker draws a new random sample

#### Scenario: Small roster
- **WHEN** fewer than 7 emcee names are available
- **THEN** the ticker is not shown and the rest of the home page still loads

### Requirement: Most-used venues
The home page's "Where it went down" band SHALL list up to 8 venues that held 2 or more events, ordered by the number of events held (most first, then by name). Each venue SHALL show its picture, name, province and the number of events it held, and link to its venue page. The band SHALL also show the total number of venues on file and link to `/locations`. The band SHALL be hidden when no venue held 2 or more events.

#### Scenario: Busiest venue first
- **WHEN** B-Side held 44 events and TIU Theater held 20
- **THEN** B-Side is listed before TIU Theater, and its tile says "44 events"

#### Scenario: One-off venue left out
- **WHEN** a venue held only 1 event
- **THEN** it is not listed in the band, though it still counts toward the venues on file

#### Scenario: Ties broken by name
- **WHEN** two venues held the same number of events
- **THEN** they are listed alphabetically

#### Scenario: No frequent venues
- **WHEN** no venue held 2 or more events
- **THEN** the band is not shown
