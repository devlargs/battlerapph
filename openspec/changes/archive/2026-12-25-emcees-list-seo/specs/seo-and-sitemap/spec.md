# Spec Delta

## ADDED Requirements

### Requirement: Emcees list snippet
The title of `/emcees` SHALL be "Battle Rap Emcees | FlipTop Roster, Records & Lyrics". Its description SHALL give the number of emcees in the archive and, from page 2, the page number and the last page. When the number is not known the description SHALL leave it out. The structured-data list SHALL give each emcee's name and address.

#### Scenario: Later page
- **WHEN** a search engine opens `/emcees?page=3` and there are 440 emcees
- **THEN** the title ends with "| Page 3" and the description contains "440 emcees" and "Page 3 of 19"

#### Scenario: Named entries
- **WHEN** a search engine reads the structured data of `/emcees`
- **THEN** each of the 24 list entries has an emcee's name and address

### Requirement: Emcee letter page metadata
An emcee letter page SHALL name `/emcees?letter=<letter>` as its canonical address, with its page number from page 2, and be indexable. Its title and description SHALL name the letter, and the description SHALL give the number of emcees. It SHALL carry the breadcrumbs Home, Emcees, the letter. A letter with no emcees SHALL answer 404.

#### Scenario: Letter page head
- **WHEN** a search engine opens `/emcees?letter=s` and 42 aliases start with S
- **THEN** the canonical address is `/emcees?letter=s`, the description says 42 emcees and the page is not marked `noindex`

#### Scenario: Empty letter
- **WHEN** a crawler requests `/emcees?letter=x` and no alias starts with X
- **THEN** the response is 404

### Requirement: Emcee sort addresses
`/emcees?sort=views_desc` SHALL name itself as its canonical address, have its own title and be indexable. Its later pages, and every page of `/emcees?sort=alias_desc`, SHALL name their own address as canonical and be marked `noindex, follow`.

#### Scenario: Most viewed
- **WHEN** a search engine opens `/emcees?sort=views_desc`
- **THEN** the canonical address is `/emcees?sort=views_desc`, the title says "Most Viewed" and the page is not marked `noindex`

#### Scenario: Reverse order
- **WHEN** a search engine opens `/emcees?sort=alias_desc`
- **THEN** the page is marked `noindex, follow`

## MODIFIED Requirements

### Requirement: List page indexing
On list pages, page numbers above 1 SHALL appear in the canonical address and title ("| Page N"). Every page of an unsearched list that has results SHALL, unless its sort is excluded by another requirement, be server-rendered with those results and be indexable, up to page 500. A page with a text query, past the last page of results, or above page 500 SHALL ask search engines not to index it while still following its links (`noindex, follow`).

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
`/sitemap.xml` SHALL be a sitemap index listing one sitemap for the site's pages and one per kind of content (battles, emcees, events, venues, tournaments, leagues). Each kind's sitemap SHALL hold at most 10,000 addresses; a kind with more SHALL be split into numbered files (`/sitemaps/battles.xml`, `/sitemaps/battles-2.xml`, …), and a kind with nothing in it SHALL be left out. Together the files SHALL list the home, battles, latest battles, emcees, events, locations and tournaments pages, the most viewed emcees page, every battle year page and every emcee letter page, plus every battle that has a transcript and every emcee, event, venue, tournament and league by slug (or id when it has none), with no upper limit on how many. Every address SHALL carry a last-modified date: content its last update, a venue or league the later of its own last update and its latest event's, a tournament the later of its own last update and its latest match's, a year page the latest update among its battles, a letter page the latest update among its emcees, the battles, latest battles, emcees, most viewed emcees, events, locations and tournaments pages their latest item's, and the home page the latest across all content. Each index entry SHALL carry the latest date among the addresses in that file. A sitemap file that does not exist SHALL answer 404. Every response SHALL be cacheable for one hour.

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
- **THEN** it lists `/battles?sort=recent` and `/battles?year=2019`, each with a last-modified date

#### Scenario: Unknown sitemap file
- **WHEN** a crawler asks for `/sitemaps/battles-9.xml` and there are fewer than 80,001 battles
- **THEN** the response is 404

#### Scenario: Battle without a transcript
- **WHEN** a battle has no transcript
- **THEN** no sitemap file lists it

#### Scenario: Letter pages in the sitemap
- **WHEN** a crawler reads `/sitemaps/pages.xml`
- **THEN** it lists `/emcees?sort=views_desc` and `/emcees?letter=a`, each with a last-modified date
