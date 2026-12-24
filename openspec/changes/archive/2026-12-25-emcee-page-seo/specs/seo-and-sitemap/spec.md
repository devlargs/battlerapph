# Spec Delta

## MODIFIED Requirements

### Requirement: Emcee profile page data
An emcee page SHALL describe a profile page about the person, with the leagues they have battled in, each with the address of its league page, and the same description the profile shows. The person SHALL list the 5 latest events they battled at that have a date and a venue, each with its name, page address, date, organising league, and venue with the venue's address. Events without a venue SHALL be left out.

#### Scenario: Emcee profile page
- **WHEN** a search engine reads the page of an emcee who battled in FlipTop and Sunugan
- **THEN** it finds a profile page whose person is a member of FlipTop and Sunugan, each with its league page address

#### Scenario: Events performed at
- **WHEN** a search engine reads the page of an emcee who battled at 12 events with venues
- **THEN** the person lists the 5 latest, each with its date, venue and the venue's address

#### Scenario: Emcee without a bio
- **WHEN** a search engine reads the page of an emcee with no bio
- **THEN** the person's description is the one built from their battles

### Requirement: Emcee search snippet
An emcee page's title SHALL be "<alias> | <league> Battles, Record & Lyrics", naming the league of most of the emcee's battles ("Battles, Record & Lyrics" alone when none has a league). Its description SHALL be the emcee's description followed by their record ("<W> wins, <L> losses"), or, when there is no description, the one the profile builds from their battles.

#### Scenario: FlipTop emcee
- **WHEN** a search engine reads the page of Damsa, whose battles are mostly FlipTop, with 12 wins and 5 losses
- **THEN** the title is "Damsa | FlipTop Battles, Record & Lyrics" and the description ends with the 12 wins and 5 losses

#### Scenario: Emcee without a description
- **WHEN** a search engine reads the page of an emcee with no description and 5 battles
- **THEN** the description gives their number of battles, league, years and latest battle

## ADDED Requirements

### Requirement: Machine-readable dates
Every battle or event date shown on the home, battle, year, event, events list, emcee, venue and league pages SHALL carry the same day in machine-readable form (`2019-08-10`). The day shown and the machine-readable day SHALL both be the calendar day in the Philippines. A missing date SHALL carry none.

#### Scenario: Battle history date
- **WHEN** a search engine reads an emcee's battle held on August 10, 2019
- **THEN** its date carries `2019-08-10`

#### Scenario: Event stored at Philippine midnight
- **WHEN** an event stored as 2019-08-09 16:00 UTC is shown in the events list and on its venue's page
- **THEN** both show August 10, 2019
