# Spec Delta

## ADDED Requirements

### Requirement: Events list snippet
The title of `/events` SHALL be "Battle Rap Events | Every FlipTop Line-up, Results & Lyrics". Its description SHALL give the number of events in the archive, the first and last year they were held and, from page 2, the page number and the last page. When the number or the years are not known the description SHALL leave them out. The structured-data list SHALL give each event's name and address.

#### Scenario: First page
- **WHEN** a search engine opens `/events` and there are 189 events held from 2010 to 2026
- **THEN** the description contains "189 battle rap events from 2010 to 2026"

#### Scenario: Later page
- **WHEN** a search engine opens `/events?page=3` and there are 189 events
- **THEN** the title ends with "| Page 3" and the description contains "Page 3 of 8"

#### Scenario: Named entries
- **WHEN** a search engine reads the structured data of `/events`
- **THEN** each of the 24 list entries has an event's name and address

### Requirement: Filtered events lists
A page of `/events` with a league, or with a sort other than "Newest first", SHALL name its own address as canonical and be marked `noindex, follow`.

#### Scenario: League filter
- **WHEN** a search engine opens `/events?league=<id>`
- **THEN** the page is marked `noindex, follow` and its canonical address keeps `league=<id>`

#### Scenario: Other sort
- **WHEN** a search engine opens `/events?sort=name_asc`
- **THEN** the page is marked `noindex, follow` and its canonical address is `/events?sort=name_asc`

### Requirement: Event year page metadata
An event year page SHALL name `/events?year=<year>` as its canonical address, with its page number from page 2, and be indexable. Its title SHALL name the year, and its description SHALL give the year and its number of events. It SHALL carry the breadcrumbs Home, Events, the year and a list of the events it shows. A year with no events SHALL answer 404.

#### Scenario: Year page head
- **WHEN** a search engine opens `/events?year=2019` and 14 events were held that year
- **THEN** the canonical address is `/events?year=2019`, the description says 14 battle rap events in 2019 and the page is not marked `noindex`

#### Scenario: Year without events
- **WHEN** a crawler requests `/events?year=1999`
- **THEN** the response is 404

## MODIFIED Requirements

### Requirement: List page indexing
On list pages, page numbers above 1 SHALL appear in the canonical address and title ("| Page N"). Every page of an unsearched list that has results SHALL, unless its filter or sort is excluded by another requirement, be server-rendered with those results and be indexable, up to page 500. A page with a text query, past the last page of results, or above page 500 SHALL ask search engines not to index it while still following its links (`noindex, follow`).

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
`/sitemap.xml` SHALL be a sitemap index listing one sitemap for the site's pages and one per kind of content (battles, emcees, events, venues, tournaments, leagues). Each kind's sitemap SHALL hold at most 10,000 addresses; a kind with more SHALL be split into numbered files (`/sitemaps/battles.xml`, `/sitemaps/battles-2.xml`, …), and a kind with nothing in it SHALL be left out. Together the files SHALL list the home, battles, latest battles, emcees, events, locations and tournaments pages, the most viewed emcees page, every battle year page, every event year page and every emcee letter page, plus every battle that has a transcript and every emcee, event, venue, tournament and league by slug (or id when it has none), with no upper limit on how many. Every address SHALL carry a last-modified date: content its last update, a venue or league the later of its own last update and its latest event's, a tournament the later of its own last update and its latest match's, a year page the latest update among its battles or events, a letter page the latest update among its emcees, the battles, latest battles, emcees, most viewed emcees, events, locations and tournaments pages their latest item's, and the home page the latest across all content. Each index entry SHALL carry the latest date among the addresses in that file. A sitemap file that does not exist SHALL answer 404. Every response SHALL be cacheable for one hour.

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
