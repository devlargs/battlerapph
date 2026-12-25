# Spec Delta

## MODIFIED Requirements

### Requirement: Other previews
The home page SHALL also show the 8 most-watched battles, the 16 most viewed emcees with pictures (most viewed first), the 6 latest events, the most-used venues, and a "Search everything" prompt. The emcees SHALL be in the page as first served, so search engines follow links to them.

#### Scenario: Most watched
- **WHEN** a visitor opens the home page
- **THEN** "Most watched" lists the 8 battles with the most views

#### Scenario: Most viewed emcees
- **WHEN** a search engine reads the home page as first served
- **THEN** "The roster" links the 16 emcees with pictures whose battles have the most views, not the alphabetically first ones

#### Scenario: Popular emcee without a picture
- **WHEN** one of the 16 most viewed emcees has no picture
- **THEN** that emcee is left out and the next most viewed emcee with a picture takes the place, so 16 are still shown

#### Scenario: Latest events
- **WHEN** a visitor opens the home page
- **THEN** "Latest events" lists the 6 newest events

## ADDED Requirements

### Requirement: Home page carries only what it shows
The home page as first served SHALL carry no battles, emcees or events beyond those it lists, nor an emcee's links, hometown, real name or description, and its embedded data SHALL stay under 35 KB before compression. The requests for its data SHALL all start together, none waiting for another's result, and a featured battle that cannot be loaded SHALL NOT stop the rest of the page.

#### Scenario: Embedded data
- **WHEN** the home page's HTML is fetched
- **THEN** its embedded data holds 8 battles, 16 emcees and 6 events in those lists and is under 35 KB before compression

#### Scenario: Slow featured battle
- **WHEN** the server renders the home page and the featured battle takes long to load
- **THEN** the requests for the other parts have already been sent

#### Scenario: Featured battle fails
- **WHEN** the featured battle cannot be loaded and the rest can
- **THEN** the page answers 200 with its other parts
