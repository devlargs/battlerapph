# seo-and-sitemap Delta

## ADDED Requirements

### Requirement: Battle share image
A battle page's preview image SHALL be the video's 1280×720 YouTube thumbnail when it is known to have one, otherwise the 480×360 thumbnail, and the page SHALL state the image's width and height.

#### Scenario: Large thumbnail
- **WHEN** a battle whose video has the 1280×720 thumbnail is shared
- **THEN** the preview image is that thumbnail, stated as 1280 by 720

#### Scenario: No large thumbnail
- **WHEN** a battle's video has no 1280×720 thumbnail, or it was never checked
- **THEN** the preview image is the 480×360 thumbnail, stated as 480 by 360

### Requirement: Battles without a transcript
The page of a battle with no transcript SHALL be marked `noindex, follow`, and SHALL become indexable as soon as it has one.

#### Scenario: Not transcribed yet
- **WHEN** a search engine opens a battle that has a video but no transcript
- **THEN** the page is marked `noindex, follow`

#### Scenario: Transcribed battle
- **WHEN** a search engine opens a battle with a transcript
- **THEN** the page is not marked `noindex`

## MODIFIED Requirements

### Requirement: Structured data
Battle pages SHALL describe the video with up to 10 clips and with the address that opens it at any second (`/battles/<slug>?t=<seconds>`); emcee pages a person, event pages an event and venue pages a place, each with breadcrumbs; the home page the organisation and a site search pointing at `/battles?q=`. A transcript with two or more numbered rounds SHALL give one clip per round, named "Round N: <battle name>"; any other transcript SHALL give one clip per emcee verse, named "Verse N: <battle name>". Clips SHALL be in time order with different start times, and SHALL be left out when there would be only one. A battle page's breadcrumbs SHALL run Home, Events, the event, the battle, or Home, Battles, the battle when it has no event.

#### Scenario: Battle structured data
- **WHEN** a search engine reads a battle page with lyrics in three rounds
- **THEN** it finds a video description with three clips, the first named "Round 1: " and the battle name

#### Scenario: Transcript without rounds
- **WHEN** a search engine reads the page of a battle whose transcript has no round numbers and six emcee verses
- **THEN** it finds six clips named "Verse 1: …" to "Verse 6: …", each starting at that verse's first line

#### Scenario: Short interjection
- **WHEN** an emcee says two lines during the other emcee's verse
- **THEN** no clip starts at the interjection

#### Scenario: Any second of the video
- **WHEN** a search engine reads a battle page with a video
- **THEN** the video carries a seek action pointing at the battle's address with `?t=`

#### Scenario: Battle breadcrumbs
- **WHEN** a search engine reads the page of Damsa vs Towpher, held at Unibersikulo 7
- **THEN** its breadcrumbs are Home, Events, Unibersikulo 7, Damsa vs Towpher

### Requirement: Sitemap
`/sitemap.xml` SHALL be a sitemap index listing one sitemap for the site's pages and one per kind of content (battles, emcees, events, venues, tournaments, leagues). Each kind's sitemap SHALL hold at most 10,000 addresses; a kind with more SHALL be split into numbered files (`/sitemaps/battles.xml`, `/sitemaps/battles-2.xml`, …), and a kind with nothing in it SHALL be left out. Together the files SHALL list the home, battles, latest battles, emcees, events, locations and tournaments pages and every battle year page, plus every battle that has a transcript and every emcee, event, venue, tournament and league by slug (or id when it has none), with no upper limit on how many. Every address SHALL carry a last-modified date: content its last update, a venue or league the later of its own last update and its latest event's, a tournament the later of its own last update and its latest match's, a year page the latest update among its battles, the battles, latest battles, emcees, events, locations and tournaments pages their latest item's, and the home page the latest across all content. Each index entry SHALL carry the latest date among the addresses in that file. A sitemap file that does not exist SHALL answer 404. Every response SHALL be cacheable for one hour.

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

### Requirement: Battle video details
A battle's video description SHALL state its language (Filipino), its YouTube view count when known and a link to each emcee's page. It SHALL name the league, not this site, as the video's publisher and creator, and name neither when the league is unknown. It SHALL give the event as where the video was recorded, with its date and, when known, its venue and address. It SHALL list every YouTube thumbnail size the video is known to have.

#### Scenario: Battle view count and language
- **WHEN** a battle's video has 120,000 views
- **THEN** its video description states 120,000 watches and the language `fil`

#### Scenario: League credited
- **WHEN** a search engine reads the video description of a FlipTop battle
- **THEN** its publisher and creator are FlipTop, linking to FlipTop's league page

#### Scenario: Where it was recorded
- **WHEN** a battle's event has a date and a venue with an address
- **THEN** the video description gives the event's name, date, venue and address

### Requirement: Organisation logo
The home page SHALL describe the organisation and the website in one structured data graph, each with a fixed identifier (`<site address>/#organization` and `<site address>/#website`), a description and the alternate names "Battle Rap Philippines" and "BattleRapPH". The organisation SHALL include the site logo and the Philippines as the area served. The website SHALL state its languages (English and Filipino), name the organisation as its publisher and carry the site search. A battle page's video SHALL NOT name this organisation as its publisher. Social profiles SHALL be listed only when they are the site's own.

#### Scenario: Home page
- **WHEN** a search engine reads the home page
- **THEN** the organisation carries a logo address on the site

#### Scenario: Alternate names
- **WHEN** a search engine reads the home page's organisation and website descriptions
- **THEN** both list "Battle Rap Philippines" and "BattleRapPH" as alternate names and carry a description

#### Scenario: Battle video publisher
- **WHEN** a search engine reads a battle page's video description
- **THEN** its publisher is the league that published the video, not `https://battlerapph.com/#organization`

### Requirement: Battle search snippet
A battle page's title SHALL be "<battle name> Lyrics | <league> <event> (<year>)" in at most 65 characters, without repeating a league the event name already has. When that is too long the league SHALL be left out; when it is still too long the league SHALL take the event's place, and after that only the year SHALL follow the battle name. A battle with no event SHALL be titled "<battle name> | <league> Lyrics & Transcript", without the league when there is none. The description SHALL say who won when the result is recorded, with the judges' vote count ("won 3-2") when judges' votes are recorded.

#### Scenario: Judged battle
- **WHEN** Damsa beat Towpher with 3 of 5 judges' votes
- **THEN** the description includes "Damsa won 3-2"

#### Scenario: No recorded result
- **WHEN** a battle has no recorded winner
- **THEN** the description names no winner

#### Scenario: Title leads with the search
- **WHEN** Damsa vs Towpher was held at FlipTop's Unibersikulo 7 in 2019
- **THEN** the title is "Damsa vs Towpher Lyrics | FlipTop Unibersikulo 7 (2019)"

#### Scenario: Long title
- **WHEN** the league, event and year do not fit in 65 characters
- **THEN** the league is left out and the title still ends with the year
