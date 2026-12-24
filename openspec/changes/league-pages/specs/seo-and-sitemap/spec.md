## MODIFIED Requirements

### Requirement: Sitemap
`/sitemap.xml` SHALL be a sitemap index listing one sitemap for the site's pages and one per kind of content (battles, emcees, events, venues, tournaments, leagues). Each kind's sitemap SHALL hold at most 10,000 addresses; a kind with more SHALL be split into numbered files (`/sitemaps/battles.xml`, `/sitemaps/battles-2.xml`, …), and a kind with nothing in it SHALL be left out. Together the files SHALL list the home, battles, emcees, events, locations and tournaments pages, plus every battle, emcee, event, venue, tournament and league by slug (or id when it has none), with no upper limit on how many. Every address SHALL carry a last-modified date: content its last update, a venue or league the later of its own last update and its latest event's, a tournament the later of its own last update and its latest match's, the battles, emcees, events, locations and tournaments pages their latest item's, and the home page the latest across all content. Each index entry SHALL carry the latest date among the addresses in that file. A sitemap file that does not exist SHALL answer 404. Every response SHALL be cacheable for one hour.

#### Scenario: New battle in the sitemap
- **WHEN** a battle is added and the cached sitemap expires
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

#### Scenario: Unknown sitemap file
- **WHEN** a crawler asks for `/sitemaps/battles-9.xml` and there are fewer than 80,001 battles
- **THEN** the response is 404

### Requirement: Emcee profile page data
An emcee page SHALL describe a profile page about the person, with the leagues they have battled in, each with the address of its league page.

#### Scenario: Emcee profile page
- **WHEN** a search engine reads the page of an emcee who battled in FlipTop and Sunugan
- **THEN** it finds a profile page whose person is a member of FlipTop and Sunugan, each with its league page address

### Requirement: Event and venue structured data
An event page's event SHALL carry a description and an end date, and its organiser SHALL be the league with the address of its league page. A venue page's place SHALL list up to 20 of its latest events, each with its name, date and address.

#### Scenario: Event organiser
- **WHEN** a search engine reads the page of a FlipTop event
- **THEN** the organiser is FlipTop with the address `/leagues/fliptop` on this site

#### Scenario: Venue events
- **WHEN** a search engine reads a venue page with 25 events
- **THEN** the place lists the 20 latest events
