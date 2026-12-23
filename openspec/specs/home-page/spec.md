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

### Requirement: Freshly transcribed
"Freshly transcribed" SHALL show the 4 most recently created published battles that have lyrics, excluding the featured battle.

#### Scenario: Unpublished battle
- **WHEN** a battle has lyrics but is not published
- **THEN** it is not shown under "Freshly transcribed"

### Requirement: Other previews
The home page SHALL also show the 8 most-watched battles, up to 16 emcees with pictures, the 3 latest events and 4 venues, and a "Search everything" prompt.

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
