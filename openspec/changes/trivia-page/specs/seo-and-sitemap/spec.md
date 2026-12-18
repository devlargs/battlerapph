## MODIFIED Requirements

### Requirement: Structured data
Battle pages SHALL describe the video with up to 10 round clips; emcee pages a person, event pages an event, venue pages a place and trivia entry pages an article (headline, date published, date modified), each with breadcrumbs; the home page the organisation and a site search pointing at `/battles?q=`.

#### Scenario: Battle structured data
- **WHEN** a search engine reads a battle page with lyrics in three rounds
- **THEN** it finds a video description with three clips

#### Scenario: Trivia entry structured data
- **WHEN** a search engine reads a published trivia entry page
- **THEN** it finds an article with the entry's title as headline, its published and updated dates, and breadcrumbs Home › Trivia › entry

### Requirement: Sitemap
`/sitemap.xml` SHALL be a sitemap index listing one sitemap for the site's pages and one per kind of content (battles, emcees, events, venues, trivia). Each kind's sitemap SHALL hold at most 10,000 addresses; a kind with more SHALL be split into numbered files (`/sitemaps/battles.xml`, `/sitemaps/battles-2.xml`, …), and a kind with nothing in it SHALL be left out. Together the files SHALL list the home, battles, emcees, events, locations, trivia and stats pages, plus every battle, emcee, event, venue and published trivia entry by slug (or id when it has none), with no upper limit on how many. Every address SHALL carry a last-modified date: content its last update, a venue the later of its own last update and its latest event's, the battles, emcees, events, locations and trivia pages their latest item's, and the home and stats pages the latest across all content. Each index entry SHALL carry the latest date among the addresses in that file. A sitemap file that does not exist SHALL answer 404. Every response SHALL be cacheable for one hour.

#### Scenario: New battle in the sitemap
- **WHEN** a battle is added and the cached sitemap expires
- **THEN** the battles sitemap includes the battle's address with its last update

#### Scenario: Sitemap index
- **WHEN** a crawler reads `/sitemap.xml`
- **THEN** it gets a sitemap index pointing at the pages, battles, emcees, events and locations sitemaps, each with a last-modified date

#### Scenario: More battles than one file holds
- **WHEN** there are 10,001 battles
- **THEN** the index lists `/sitemaps/battles.xml` with 10,000 battles and `/sitemaps/battles-2.xml` with the last one

#### Scenario: Venue date follows its events
- **WHEN** an event held at a venue is edited
- **THEN** the venue's sitemap entry shows the event's update date

#### Scenario: Unknown sitemap file
- **WHEN** a crawler asks for `/sitemaps/battles-9.xml` and there are fewer than 80,001 battles
- **THEN** the response is 404

#### Scenario: Draft trivia entry
- **WHEN** a trivia entry is a draft
- **THEN** no sitemap lists its address
