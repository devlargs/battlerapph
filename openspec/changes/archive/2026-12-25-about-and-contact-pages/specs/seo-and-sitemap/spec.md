# Spec Delta

## MODIFIED Requirements

### Requirement: Sitemap
`/sitemap.xml` SHALL be a sitemap index listing one sitemap for the site's pages and one per kind of content (battles, emcees, events, venues, tournaments, leagues). Each kind's sitemap SHALL hold at most 10,000 addresses; a kind with more SHALL be split into numbered files (`/sitemaps/battles.xml`, `/sitemaps/battles-2.xml`, …), and a kind with nothing in it SHALL be left out. Together the files SHALL list the home, battles, latest battles, emcees, events, locations and tournaments pages, the about, contact, privacy and terms pages, the most viewed emcees page, every battle year page, every event year page and every emcee letter page, plus every battle that has a transcript and every emcee, event, venue, tournament and league by slug (or id when it has none), with no upper limit on how many. Every address SHALL carry a last-modified date: content its last update, a venue or league the later of its own last update and its latest event's, a tournament the later of its own last update and its latest match's, a year page the latest update among its battles or events, a letter page the latest update among its emcees, the battles, latest battles, emcees, most viewed emcees, events, locations and tournaments pages their latest item's, the about, contact, privacy and terms pages the date their text last changed, and the home page the latest across all content. Each index entry SHALL carry the latest date among the addresses in that file. A sitemap file that does not exist SHALL answer 404. Every response SHALL be cacheable for one hour.

#### Scenario: New battle in the sitemap
- **WHEN** a battle with a transcript is added and the cached sitemap expires
- **THEN** the battles sitemap includes the battle's address with its last update

#### Scenario: Sitemap index
- **WHEN** a crawler reads `/sitemap.xml`
- **THEN** it gets a sitemap index pointing at the pages, battles, emcees, events, locations, tournaments and leagues sitemaps, each with a last-modified date

#### Scenario: More battles than one file holds
- **WHEN** there are 10,001 battles
- **THEN** the index lists `/sitemaps/battles.xml` with 10,000 battles and `/sitemaps/battles-2.xml` with the last one

#### Scenario: Venue date follows its events
- **WHEN** an event held at a venue is edited
- **THEN** the venue's sitemap entry shows the event's update date

#### Scenario: Tournament in the sitemap
- **WHEN** a crawler reads `/sitemaps/tournaments.xml`
- **THEN** it lists `/tournaments/isabuhay-2026` with the date of the tournament's latest change

#### Scenario: League in the sitemap
- **WHEN** a crawler reads `/sitemaps/leagues.xml`
- **THEN** it lists `/leagues/fliptop` with a last-modified date

#### Scenario: Year pages in the sitemap
- **WHEN** a crawler reads `/sitemaps/pages.xml`
- **THEN** it lists `/battles?sort=recent`, `/battles?year=2019` and `/events?year=2019`, each with a last-modified date

#### Scenario: Unknown sitemap file
- **WHEN** a crawler asks for `/sitemaps/battles-9.xml` and there are fewer than 80,001 battles
- **THEN** the response is 404

#### Scenario: Battle without a transcript
- **WHEN** a battle has no transcript
- **THEN** no sitemap file lists it

#### Scenario: Letter pages in the sitemap
- **WHEN** a crawler reads `/sitemaps/pages.xml`
- **THEN** it lists `/emcees?sort=views_desc` and `/emcees?letter=a`, each with a last-modified date

#### Scenario: Text pages in the sitemap
- **WHEN** a crawler reads `/sitemaps/pages.xml`
- **THEN** it lists `/about`, `/contact`, `/privacy` and `/terms`, each with a last-modified date

### Requirement: Organisation logo
The home page SHALL describe the organisation and the website in one structured data graph, each with a fixed identifier (`<site address>/#organization` and `<site address>/#website`), a description and the alternate names "Battle Rap Philippines" and "BattleRapPH". The organisation SHALL include the site logo and the Philippines as the area served, name `/about` as the page about it and `/contact` as its contact point. The website SHALL state its languages (English and Filipino), name the organisation as its publisher and carry the site search. A battle page's video SHALL NOT name this organisation as its publisher. Social profiles SHALL be listed only when they are the site's own.

#### Scenario: Home page
- **WHEN** a search engine reads the home page
- **THEN** the organisation carries a logo address on the site

#### Scenario: Alternate names
- **WHEN** a search engine reads the home page's organisation and website descriptions
- **THEN** both list "Battle Rap Philippines" and "BattleRapPH" as alternate names and carry a description

#### Scenario: Battle video publisher
- **WHEN** a search engine reads a battle page's video description
- **THEN** its publisher is the league that published the video, not `https://battlerapph.com/#organization`

#### Scenario: Page about the organisation
- **WHEN** a search engine reads the home page
- **THEN** the organisation points at `<site address>/about`, and that page describes the same organisation identifier

## ADDED Requirements

### Requirement: Text page breadcrumbs
The about, contact, privacy and terms pages SHALL carry breadcrumbs in structured data: Home, then the page.

#### Scenario: Privacy breadcrumbs
- **WHEN** a search engine reads `/privacy`
- **THEN** it finds the breadcrumbs Home and Privacy policy, the second with the address `/privacy`
