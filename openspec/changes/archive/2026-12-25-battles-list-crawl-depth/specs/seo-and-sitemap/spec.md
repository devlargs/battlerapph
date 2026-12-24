# Spec Delta

## MODIFIED Requirements

### Requirement: List page indexing
On list pages, page numbers above 1 SHALL appear in the canonical address and title ("| Page N"). Every page of an unsearched list that has results SHALL be server-rendered with those results and be indexable, up to page 500. A page with a text query, past the last page of results, or above page 500 SHALL ask search engines not to index it while still following its links (`noindex, follow`).

#### Scenario: Filtered list
- **WHEN** a search engine opens `/battles?q=abra`
- **THEN** the page is marked not to be indexed

#### Scenario: Deep page
- **WHEN** a search engine opens `/battles?page=30` and there are 1,366 battles
- **THEN** the server's HTML lists 24 battles and is not marked `noindex`

#### Scenario: Last server-rendered page
- **WHEN** a search engine opens `/battles?page=57` and there are 1,366 battles
- **THEN** the server's HTML lists the last 22 battles and is not marked `noindex`

#### Scenario: Page beyond the server-rendered limit
- **WHEN** a search engine opens `/emcees?page=21` and there are 440 emcees
- **THEN** the page is marked `noindex, follow`

### Requirement: Sitemap
`/sitemap.xml` SHALL be a sitemap index listing one sitemap for the site's pages and one per kind of content (battles, emcees, events, venues, tournaments, leagues). Each kind's sitemap SHALL hold at most 10,000 addresses; a kind with more SHALL be split into numbered files (`/sitemaps/battles.xml`, `/sitemaps/battles-2.xml`, …), and a kind with nothing in it SHALL be left out. Together the files SHALL list the home, battles, latest battles, emcees, events, locations and tournaments pages and every battle year page, plus every battle, emcee, event, venue, tournament and league by slug (or id when it has none), with no upper limit on how many. Every address SHALL carry a last-modified date: content its last update, a venue or league the later of its own last update and its latest event's, a tournament the later of its own last update and its latest match's, a year page the latest update among its battles, the battles, latest battles, emcees, events, locations and tournaments pages their latest item's, and the home page the latest across all content. Each index entry SHALL carry the latest date among the addresses in that file. A sitemap file that does not exist SHALL answer 404. Every response SHALL be cacheable for one hour.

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

#### Scenario: Year pages in the sitemap
- **WHEN** a crawler reads `/sitemaps/pages.xml`
- **THEN** it lists `/battles?sort=recent` and `/battles?year=2019`, each with a last-modified date

#### Scenario: Unknown sitemap file
- **WHEN** a crawler asks for `/sitemaps/battles-9.xml` and there are fewer than 80,001 battles
- **THEN** the response is 404

## ADDED Requirements

### Requirement: Latest battles address
`/battles?sort=recent` SHALL name itself as its canonical address, have the title "Latest Battles | New Philippine Battle Rap Transcripts" and be indexable. Its later pages SHALL carry their own page number in the canonical address and be marked `noindex, follow`.

#### Scenario: Latest battles
- **WHEN** a search engine opens `/battles?sort=recent`
- **THEN** the canonical address is `/battles?sort=recent` and the page is not marked `noindex`

#### Scenario: Later page of the latest battles
- **WHEN** a search engine opens `/battles?page=2&sort=recent`
- **THEN** the page is marked `noindex, follow`

### Requirement: Battle year page metadata
A battle year page SHALL name `/battles?year=<year>` as its canonical address, be indexable, and give the year and its number of battles in its description. It SHALL carry breadcrumbs (Home, Battles, the year) and a list of every battle it shows. A year with no battles SHALL answer 404.

#### Scenario: Year page head
- **WHEN** a search engine opens `/battles?year=2019` and 113 battles were held that year
- **THEN** the canonical address is `/battles?year=2019`, the description says 113 battles, and the structured data lists 113 battle addresses

#### Scenario: Year without battles
- **WHEN** a crawler requests `/battles?year=1999`
- **THEN** the response is 404

### Requirement: List page breadcrumbs
The battles, emcees, events and locations pages SHALL carry breadcrumbs in structured data: Home, then the list.

#### Scenario: Battles breadcrumbs
- **WHEN** a search engine reads `/battles?page=3`
- **THEN** it finds the breadcrumbs Home and Battles, the second with the address `/battles`

### Requirement: Battles list description
The description of `/battles` SHALL give the number of battles in the archive and, from page 2, the page number and the last page. When the number is not known the description SHALL leave it out.

#### Scenario: Later page
- **WHEN** a search engine opens `/battles?page=3` and there are 1,366 battles
- **THEN** the description contains "1,366 battles" and "Page 3 of 57"
