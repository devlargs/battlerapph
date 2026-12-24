# Spec Delta

## MODIFIED Requirements

### Requirement: Sitemap
`/sitemap.xml` SHALL be a sitemap index listing one sitemap for the site's pages and one per kind of content (battles, emcees, events, venues, tournaments). Each kind's sitemap SHALL hold at most 10,000 addresses; a kind with more SHALL be split into numbered files (`/sitemaps/battles.xml`, `/sitemaps/battles-2.xml`, …), and a kind with nothing in it SHALL be left out. Together the files SHALL list the home, battles, emcees, events, locations and tournaments pages, plus every battle, emcee, event, venue and tournament by slug (or id when it has none), with no upper limit on how many. Every address SHALL carry a last-modified date: content its last update, a venue the later of its own last update and its latest event's, a tournament the later of its own last update and its latest match's, the battles, emcees, events, locations and tournaments pages their latest item's, and the home page the latest across all content. Each index entry SHALL carry the latest date among the addresses in that file. A sitemap file that does not exist SHALL answer 404. Every response SHALL be cacheable for one hour.

#### Scenario: New battle in the sitemap
- **WHEN** a battle is added and the cached sitemap expires
- **THEN** the battles sitemap includes the battle's address with its last update

#### Scenario: Sitemap index
- **WHEN** a crawler reads `/sitemap.xml`
- **THEN** it gets a sitemap index pointing at the pages, battles, emcees, events, locations and tournaments sitemaps, each with a last-modified date

#### Scenario: More battles than one file holds
- **WHEN** there are 10,001 battles
- **THEN** the index lists `/sitemaps/battles.xml` with 10,000 battles and `/sitemaps/battles-2.xml` with the last one

#### Scenario: Venue date follows its events
- **WHEN** an event held at a venue is edited
- **THEN** the venue's sitemap entry shows the event's update date

#### Scenario: Tournament in the sitemap
- **WHEN** a crawler reads `/sitemaps/tournaments.xml`
- **THEN** it lists `/tournaments/isabuhay-2026` with the date of the tournament's latest change

#### Scenario: Unknown sitemap file
- **WHEN** a crawler asks for `/sitemaps/battles-9.xml` and there are fewer than 80,001 battles
- **THEN** the response is 404

## ADDED Requirements

### Requirement: Battle video details
A battle's video description SHALL state its language (Filipino), its YouTube view count when known and a link to each emcee's page.

#### Scenario: Battle view count and language
- **WHEN** a battle's video has 120,000 views
- **THEN** its video description states 120,000 watches and the language `fil`

### Requirement: Emcee profile page data
An emcee page SHALL describe a profile page about the person, with the leagues they have battled in.

#### Scenario: Emcee profile page
- **WHEN** a search engine reads the page of an emcee who battled in FlipTop and Sunugan
- **THEN** it finds a profile page whose person is a member of FlipTop and Sunugan

### Requirement: Event and venue structured data
An event page's event SHALL carry a description and an end date. A venue page's place SHALL list up to 20 of its latest events, each with its name, date and address.

#### Scenario: Venue events
- **WHEN** a search engine reads a venue page with 25 events
- **THEN** the place lists the 20 latest events

### Requirement: Tournaments list structured data
The tournaments page SHALL carry breadcrumbs and a list of the tournament pages it shows.

#### Scenario: Tournaments list
- **WHEN** a search engine reads `/tournaments` showing 21 tournaments
- **THEN** it finds breadcrumbs and a list of 21 tournament addresses

### Requirement: Organisation logo
The home page's organisation description SHALL include the site logo.

#### Scenario: Home page
- **WHEN** a search engine reads the home page
- **THEN** the organisation carries a logo address on the site

### Requirement: Emcee search snippet
An emcee page's title SHALL be "<alias> | <league> Battles, Record & Lyrics", naming the league of most of the emcee's battles ("Battles, Record & Lyrics" alone when none has a league). Its description SHALL be the emcee's description followed by their record ("<W> wins, <L> losses"), or the record alone when there is no description.

#### Scenario: FlipTop emcee
- **WHEN** a search engine reads the page of Damsa, whose battles are mostly FlipTop, with 12 wins and 5 losses
- **THEN** the title is "Damsa | FlipTop Battles, Record & Lyrics" and the description ends with the 12 wins and 5 losses

### Requirement: Battle search snippet
A battle page's description SHALL say who won when the result is recorded, with the judges' vote count ("won 3-2") when judges' votes are recorded.

#### Scenario: Judged battle
- **WHEN** Damsa beat Towpher with 3 of 5 judges' votes
- **THEN** the description includes "Damsa won 3-2"

#### Scenario: No recorded result
- **WHEN** a battle has no recorded winner
- **THEN** the description names no winner

### Requirement: Event search snippet
An event page's title SHALL lead with the league name unless the event name already contains it. Its description SHALL give the event's full date, its venue, how many battles it has and its first match-ups.

#### Scenario: Event with a card
- **WHEN** a search engine reads Unibersikulo 7, a FlipTop event at TIU Theater on 10 August 2019 with 9 battles
- **THEN** the title starts with "FlipTop Unibersikulo 7 (2019)" and the description names "August 10, 2019", TIU Theater, 9 battles and the first match-ups

### Requirement: Venue search snippet
A venue page's title SHALL include the venue's province when known. Its description SHALL give how many events were held there, the years they span and the names of its latest events.

#### Scenario: Venue with events
- **WHEN** a search engine reads TIU Theater with 12 events from 2015 to 2024
- **THEN** the description says 12 events from 2015 to 2024 and names the latest ones

### Requirement: Tournament search snippets
The tournaments page's description SHALL say how many tournaments the archive holds and name the latest completed tournament and its champion. A tournament page's description SHALL name the champion once the bracket is complete.

#### Scenario: Completed bracket
- **WHEN** a search engine reads a completed Isabuhay 2025 bracket won by Sayadd
- **THEN** its description says Sayadd won it

### Requirement: Preview locale
Every page SHALL state the link preview locale `en_PH`.

#### Scenario: Any page
- **WHEN** a link preview reads any page
- **THEN** it finds the locale `en_PH`
