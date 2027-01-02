# seo-and-sitemap Specification

## Purpose
Defines what the public site tells search engines and link previews: page titles and descriptions, canonical addresses, structured data, robots rules and the sitemap.

## Requirements

### Requirement: Page metadata
Every page SHALL have a title, a description of at most 300 characters, social preview tags with an image (a default image when the page has none) and a canonical address on the configured site URL (default `https://battlerapph.com`). When the preview image is the default image, the page SHALL also state its width (1200) and height (630).

#### Scenario: Page without its own image
- **WHEN** a page has no picture of its own
- **THEN** its preview image is the site's default image, with width 1200 and height 630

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

### Requirement: Structured data
Battle pages SHALL describe the video with up to 10 clips and with the address that opens it at any second (`/battles/<slug>?t=<seconds>`); emcee pages a person, event pages an event and venue pages a place, each with breadcrumbs; the home page the organisation and a site search pointing at `/battles?q=`. A transcript with two or more numbered rounds SHALL give one clip per round, named "Round N: <battle name>", and none for Intro, Judging or Results; any other transcript SHALL give one clip per emcee verse, named "Verse N: <battle name>". Clips SHALL be in time order with different start times, and SHALL be left out when there would be only one. A battle page's breadcrumbs SHALL run Home, Events, the event, the battle, or Home, Battles, the battle when it has no event.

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

#### Scenario: Transcript with named sections
- **WHEN** a search engine reads a battle page whose transcript has an introduction, three rounds and judging
- **THEN** it finds three clips, "Round 1" to "Round 3"

### Requirement: Sitemap
`/sitemap.xml` SHALL be a sitemap index listing one sitemap for the site's pages and one per kind of content (battles, emcees, events, venues, tournaments, leagues). Each kind's sitemap SHALL hold at most 10,000 addresses; a kind with more SHALL be split into numbered files (`/sitemaps/battles.xml`, `/sitemaps/battles-2.xml`, …), and a kind with nothing in it SHALL be left out. Together the files SHALL list the home, battles, latest battles, emcees, events, locations, tournaments and leagues pages, the about, contact, privacy and terms pages, every battle year page, every event year page and every emcee letter page, plus every battle that has a transcript and every emcee, event, venue, tournament and league by slug (or id when it has none), with no upper limit on how many. Every address SHALL carry a last-modified date: content its last update, a venue or league the later of its own last update and its latest event's, a tournament the later of its own last update and its latest match's, a year page the latest update among its battles or events, a letter page the latest update among its emcees, the battles, latest battles, emcees, events, locations, tournaments and leagues pages their latest item's, the about, contact, privacy and terms pages the date their text last changed, and the home page the latest across all content. Each index entry SHALL carry the latest date among the addresses in that file. A sitemap file that does not exist SHALL answer 404. Every response SHALL be cacheable for one hour.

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
- **THEN** it lists `/emcees` and `/emcees?letter=a`, each with a last-modified date, and no `/emcees` address with a `sort`

#### Scenario: Text pages in the sitemap
- **WHEN** a crawler reads `/sitemaps/pages.xml`
- **THEN** it lists `/about`, `/contact`, `/privacy` and `/terms`, each with a last-modified date

#### Scenario: Leagues page in the sitemap
- **WHEN** a crawler reads `/sitemaps/pages.xml`
- **THEN** it lists `/leagues` with a last-modified date

### Requirement: Robots rules
The site SHALL be indexable only when its build is configured with the indexable setting equal to `true`; any other value, or none, SHALL make it not indexable. When indexable, `robots.txt` SHALL allow every path, name no private path and point at the sitemap; account pages SHALL be kept out of search by asking search engines not to index them or follow their links. When not indexable, `robots.txt` SHALL disallow everything for every crawler and SHALL NOT mention the sitemap, and every page SHALL ask search engines not to index it or follow its links.

#### Scenario: Crawling account pages
- **WHEN** a crawler reads robots.txt on the production site and then opens `/account/settings`
- **THEN** robots.txt does not block the page, and the page is marked `noindex, nofollow`

#### Scenario: Debug page not advertised
- **WHEN** anyone reads robots.txt on the production site
- **THEN** it does not mention `/debug` and it lists the sitemap

#### Scenario: Crawling the staging site
- **WHEN** a crawler reads robots.txt on a copy built without the indexable setting
- **THEN** every path is disallowed and no sitemap is listed

#### Scenario: Staging page opened directly
- **WHEN** a search engine opens any page on a copy built without the indexable setting
- **THEN** the page is marked `noindex, nofollow`

### Requirement: Crawlable list pages
Server requests for `/battles`, `/emcees` and `/events` SHALL answer 200 without a redirect when the address carries no search settings or only non-default ones. Search settings equal to their default (empty `q`, `page` 1, the default `sort`, empty filters) SHALL be left out of the address; an address that spells them out SHALL be redirected once to the address without them, keeping every non-default setting. Cached copies of a page SHALL NOT be shared between addresses that differ in a search setting the page reads.

#### Scenario: Bare list address
- **WHEN** a crawler requests `/emcees` from the server
- **THEN** it receives the page with status 200 and no redirect

#### Scenario: Pagination survives
- **WHEN** a crawler requests `/battles?page=2`
- **THEN** it receives page 2 with status 200 and the address still has `page=2`

#### Scenario: Spelled-out defaults are cleaned
- **WHEN** a crawler requests `/battles?q=&page=1&sort=highest_viewed&league=&event=`
- **THEN** it is redirected once to `/battles`, which answers 200

#### Scenario: Changing a setting back to its default
- **WHEN** a visitor on `/events?sort=name_asc` picks "Newest first"
- **THEN** the address becomes `/events`

#### Scenario: Query strings are cached separately
- **WHEN** `/battles?page=2` is cached and then `/battles?page=3` is requested
- **THEN** the response is page 3, not the cached page 2

### Requirement: Watch page canonical
The watch page of a battle SHALL name the battle's page (`/battles/<slug>`) as its canonical address and SHALL be marked not to be indexed.

#### Scenario: Watch page head
- **WHEN** a search engine reads `/battles/plazma-vs-hallucinate/watch`
- **THEN** its canonical address is `/battles/plazma-vs-hallucinate` and it is marked `noindex`

### Requirement: Not-found page metadata
A page that answers "not found" SHALL have the title "Not found | Battle Rap PH" and SHALL be marked not to be indexed.

#### Scenario: Missing battle
- **WHEN** a visitor opens `/battles/does-not-exist`
- **THEN** the page answers 404, its title is "Not found | Battle Rap PH" and it is marked `noindex`

### Requirement: Battle description match-up
A battle's description SHALL add the emcees' match-up ("A vs B") after the battle name only when the battle name does not already name every one of its emcees, compared by whole words without regard to order, letter case or any other words in the name.

#### Scenario: Name lists emcees in another order
- **WHEN** the battle "Plazma vs Hallucinate" has emcees Hallucinate and Plazma
- **THEN** its description reads "…for Plazma vs Hallucinate at …" with no match-up in brackets

#### Scenario: Name has more than the emcees
- **WHEN** the battle "Loonie vs Zaito pt. 1" has emcees Loonie and Zaito
- **THEN** its description has no match-up in brackets

#### Scenario: Name differs from the emcees
- **WHEN** the battle "Title Match" has emcees Plazma and Hallucinate
- **THEN** its description includes "(Plazma vs Hallucinate)"

### Requirement: Transcript language
The transcript text on the battle page and the watch page SHALL be marked as Filipino (`lang="fil"`), while the rest of the page stays English.

#### Scenario: Battle page transcript
- **WHEN** a search engine reads a battle page with a transcript
- **THEN** the transcript's container carries `lang="fil"`

### Requirement: Battle video upload date and duration
The battle video description SHALL always include an upload date: the video's YouTube publish time when known, otherwise the battle's event date, otherwise when the battle was added to the site. It SHALL include the video's duration in ISO 8601 form when known and omit it otherwise.

#### Scenario: Publish time known
- **WHEN** a battle's video has a known publish time and the event has a date
- **THEN** the upload date is the publish time, not the event date

#### Scenario: Publish time unknown
- **WHEN** a battle's video has no known publish time and the event has a date
- **THEN** the upload date is the event date

#### Scenario: No publish time and no event date
- **WHEN** neither the publish time nor the event date is known
- **THEN** the upload date is when the battle was added

#### Scenario: Duration known
- **WHEN** the video is 12 minutes 5 seconds long
- **THEN** the description's duration is `PT12M5S`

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

### Requirement: Emcee profile page data
An emcee page SHALL describe a profile page about the person, with the leagues they have battled in, each with the address of its league page, and the same description the profile shows. The person SHALL list the 5 latest events they battled at that have a date and a venue, each with its name, page address, date, organising league, and venue with the venue's address. Events without a venue SHALL be left out. When the emcee's real name is on record, the person SHALL carry the given name and family name that are known, and the full name among its alternate names, after the emcee's other aliases and without repeating the alias.

#### Scenario: Emcee profile page
- **WHEN** a search engine reads the page of an emcee who battled in FlipTop and Sunugan
- **THEN** it finds a profile page whose person is a member of FlipTop and Sunugan, each with its league page address

#### Scenario: Events performed at
- **WHEN** a search engine reads the page of an emcee who battled at 12 events with venues
- **THEN** the person lists the 5 latest, each with its date, venue and the venue's address

#### Scenario: Emcee without a bio
- **WHEN** a search engine reads the page of an emcee with no bio
- **THEN** the person's description is the one built from their battles

#### Scenario: Real name on record
- **WHEN** a search engine reads the page of Loonie, whose real name is Marlon Peroramas
- **THEN** the person has the given name "Marlon", the family name "Peroramas" and "Marlon Peroramas" among its alternate names

#### Scenario: No real name on record
- **WHEN** a search engine reads the page of an emcee with no real name on record
- **THEN** the person carries no given name or family name

### Requirement: Event and venue structured data
An event page's event SHALL carry a description and an end date, its organiser SHALL be the league with the address of its league page, and every performer SHALL carry the address of their emcee page. An event page with battles SHALL also carry a list of them, each with its name and address. A venue page SHALL list up to 20 of its latest events, each with its name, address, start and end date, and performers with the address of their emcee page.

#### Scenario: Event organiser
- **WHEN** a search engine reads the page of a FlipTop event
- **THEN** the organiser is FlipTop with the address `/leagues/fliptop` on this site

#### Scenario: Event performers
- **WHEN** a search engine reads an event page with 14 emcees
- **THEN** it finds 14 performers, each with an `/emcees/…` address on this site

#### Scenario: Event battles
- **WHEN** a search engine reads an event page with 7 battles
- **THEN** it finds a list of 7 battle names and addresses

#### Scenario: Venue events
- **WHEN** a search engine reads a venue page with 25 events
- **THEN** the venue lists the 20 latest events, each with an end date and its performers

### Requirement: Tournaments list structured data
The tournaments page SHALL carry breadcrumbs and a list of the tournament pages it shows, each with its name and address.

#### Scenario: Tournaments list
- **WHEN** a search engine reads `/tournaments` showing 21 tournaments
- **THEN** it finds breadcrumbs and a list of 21 tournament names and addresses

### Requirement: Organisation logo
The home page SHALL describe the organisation and the website in one structured data graph, each with a fixed identifier (`<site address>/#organization` and `<site address>/#website`), a description and the alternate names "Battle Rap Philippines", "BattleRapPH" and the site's domain. The organisation SHALL include the site logo and the Philippines as the area served, name `/about` as the page about it and `/contact` as its contact point. The website SHALL state its languages (English and Filipino), name the organisation as its publisher and carry the site search. A battle page's video SHALL NOT name this organisation as its publisher. Social profiles SHALL be listed only when they are the site's own; the site's Ko-fi page SHALL be listed.

#### Scenario: Home page
- **WHEN** a search engine reads the home page
- **THEN** the organisation carries a logo address on the site

#### Scenario: Alternate names
- **WHEN** a search engine reads the home page's organisation and website descriptions
- **THEN** both list "Battle Rap Philippines", "BattleRapPH" and "battlerapph.com" as alternate names and carry a description

#### Scenario: Battle video publisher
- **WHEN** a search engine reads a battle page's video description
- **THEN** its publisher is the league that published the video, not `https://battlerapph.com/#organization`

#### Scenario: Page about the organisation
- **WHEN** a search engine reads the home page
- **THEN** the organisation points at `<site address>/about`, and that page describes the same organisation identifier

### Requirement: Emcee search snippet
An emcee page's title SHALL be "<alias> | <league> Battles, Record & Lyrics", naming the league of most of the emcee's battles ("Battles, Record & Lyrics" alone when none has a league). Its description SHALL be the emcee's description followed by their record ("<W> wins, <L> losses"), or, when there is no description, the one the profile builds from their battles. When the emcee's real name is on record and the description does not already contain it, "Real name: <full name>." SHALL follow the description.

#### Scenario: FlipTop emcee
- **WHEN** a search engine reads the page of Damsa, whose battles are mostly FlipTop, with 12 wins and 5 losses
- **THEN** the title is "Damsa | FlipTop Battles, Record & Lyrics" and the description ends with the 12 wins and 5 losses

#### Scenario: Emcee without a description
- **WHEN** a search engine reads the page of an emcee with no description and 5 battles
- **THEN** the description gives their number of battles, league, years and latest battle

#### Scenario: Real name in the description
- **WHEN** a search engine reads the page of Loonie, whose real name is Marlon Peroramas and whose description does not mention it
- **THEN** the description contains "Real name: Marlon Peroramas."

#### Scenario: Description already names them
- **WHEN** an emcee's description already contains their real name
- **THEN** the real name is not added a second time

### Requirement: Battle search snippet
A battle page's title SHALL be "<battle name> Lyrics & Verses | <league> <event> (<year>)" in at most 65 characters, without repeating a league the event name already has. When that is too long "& Verses" SHALL be left out first; when it is still too long the league SHALL be left out; when it is still too long the league SHALL take the event's place, and after that only the year SHALL follow the battle name. A battle with no event SHALL be titled "<battle name> | <league> Lyrics & Transcript", without the league when there is none. The description of a battle with a transcript SHALL start with "Full lyrics, verses and transcript for <battle name>". The description SHALL say who won when the result is recorded, with the judges' vote count ("won 3-2") when judges' votes are recorded.

#### Scenario: Judged battle
- **WHEN** Damsa beat Towpher with 3 of 5 judges' votes
- **THEN** the description includes "Damsa won 3-2"

#### Scenario: No recorded result
- **WHEN** a battle has no recorded winner
- **THEN** the description names no winner

#### Scenario: Title leads with the search
- **WHEN** Damsa vs Towpher was held at FlipTop's Unibersikulo 7 in 2019
- **THEN** the title is "Damsa vs Towpher Lyrics & Verses | FlipTop Unibersikulo 7 (2019)"

#### Scenario: No room for verses
- **WHEN** the title fits in 65 characters only without "& Verses"
- **THEN** the title is "<battle name> Lyrics | <league> <event> (<year>)"

#### Scenario: Long title
- **WHEN** the league, event and year do not fit in 65 characters
- **THEN** the league is left out and the title still ends with the year

### Requirement: Event search snippet
An event page's title SHALL be "<league> <event> (<year>): Lineup, Results & Lyrics" in at most 70 characters, without repeating a league the event name already has, and without "Results" when no battle has a recorded result. When that is too long, the words after the year SHALL be shortened to "Results" ("Lineup" when none is recorded), then the league SHALL be left out, and the year SHALL be kept. Its description SHALL give the event's full date, its venue, how many battles it has and its first match-ups.

#### Scenario: Event with a card
- **WHEN** a search engine reads Unibersikulo 7, a FlipTop event at TIU Theater on 10 August 2019 with 9 battles and recorded results
- **THEN** the title is "FlipTop Unibersikulo 7 (2019): Lineup, Results & Lyrics" and the description names "August 10, 2019", TIU Theater, 9 battles and the first match-ups

#### Scenario: No recorded results
- **WHEN** none of the event's battles has a recorded result
- **THEN** the title ends with "Lineup & Lyrics"

### Requirement: Venue search snippet
A venue page's title SHALL include the venue's province when known. Its description SHALL give how many events were held there, the years they span and the names of its latest events.

#### Scenario: Venue with events
- **WHEN** a search engine reads TIU Theater with 12 events from 2015 to 2024
- **THEN** the description says 12 events from 2015 to 2024 and names the latest ones

### Requirement: Tournament search snippets
The tournaments page's title and description SHALL name the tournament series it holds (a tournament's name without its year), with their league when they all share one; a title that would pass 65 characters SHALL name the league only, or "Battle Rap" when they do not share one. The description SHALL say how many tournaments the archive holds and the years they cover, and name the newest tournament that has a champion and that champion. A tournament page's description SHALL name the champion whenever one is recorded.

#### Scenario: Only Isabuhay
- **WHEN** every tournament is one of FlipTop's Isabuhay tournaments
- **THEN** the title is "Tournaments | FlipTop Isabuhay Brackets & Champions"

#### Scenario: Another league's tournament is added
- **WHEN** the archive also holds another league's "Bagsakan 2027"
- **THEN** the title names Isabuhay and Bagsakan and no league

#### Scenario: Completed bracket
- **WHEN** a search engine reads a completed Isabuhay 2025 bracket won by Sayadd
- **THEN** its description says Sayadd won it

#### Scenario: Champion recorded, not marked complete
- **WHEN** a tournament has a champion but is not marked complete
- **THEN** its page's description names the champion

### Requirement: Preview locale
Every page SHALL state the link preview locale `en_PH`.

#### Scenario: Any page
- **WHEN** a link preview reads any page
- **THEN** it finds the locale `en_PH`

### Requirement: Canonical host
A request whose host starts with `www.` SHALL answer 301 to the same path and query on the host without `www.`, over https.

#### Scenario: www address
- **WHEN** a visitor requests `https://www.battlerapph.com/battles?page=2`
- **THEN** the response is 301 to `https://battlerapph.com/battles?page=2`

### Requirement: Canonical page addresses
A GET or HEAD request for a page whose path has a trailing slash, repeated slashes or capital letters SHALL answer one 301 to the lower-case path without them, keeping the query. Paths whose last segment has a file extension, and asset and server-call paths, SHALL be left as they are.

#### Scenario: Trailing slash
- **WHEN** a crawler requests `/battles/`
- **THEN** the response is 301 to `/battles`

#### Scenario: Capital letters in a slug
- **WHEN** a visitor opens `/battles/Damsa-vs-Towpher`
- **THEN** the response is 301 to `/battles/damsa-vs-towpher`, which answers 200

#### Scenario: Repeated slashes stay on https
- **WHEN** a crawler requests `https://battlerapph.com//battles`
- **THEN** the response is one 301 to `/battles` on the same host and scheme

#### Scenario: Files are untouched
- **WHEN** a browser requests `/assets/main-AbC123.js` or `/sitemap.xml`
- **THEN** no redirect is made

### Requirement: Permanent clean-up redirects
The redirect that removes spelled-out default search settings from an address SHALL be permanent (301). Redirects to a different path, such as to the maintenance page, SHALL stay temporary.

#### Scenario: Default page number
- **WHEN** a crawler requests `/battles?page=1`
- **THEN** the response is 301 to `/battles`

#### Scenario: Maintenance redirect
- **WHEN** maintenance mode is on and a visitor opens `/battles`
- **THEN** the redirect to `/maintenance` is 307

### Requirement: Brand search signals
The home page's title SHALL be "Battle Rap PH (Philippines) | FlipTop, Motus & More Lyrics", which is under 60 characters and repeats no word, and its description SHALL be at most 160 characters and contain "Battle Rap PH", "Battle Rap Philippines", "rap battle", "FlipTop" and "other leagues". A page that sets no title or description of its own SHALL fall back to the same title and description. Text that describes the site as a whole SHALL NOT present it as an archive of FlipTop only.

#### Scenario: Home page head
- **WHEN** a search engine reads the home page
- **THEN** the title is "Battle Rap PH (Philippines) | FlipTop, Motus & More Lyrics" and the description contains "Battle Rap PH", "Battle Rap Philippines", "rap battle", "FlipTop" and "other leagues"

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
The description of `/battles` SHALL call them Philippine rap battles and give the number of battles in the archive and, from page 2, the page number and the last page. When the number is not known the description SHALL leave it out.

#### Scenario: Later page
- **WHEN** a search engine opens `/battles?page=3` and there are 1,366 battles
- **THEN** the description contains "1,366 Philippine rap battles" and "Page 3 of 57"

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

### Requirement: Emcees list snippet
The title of `/emcees` SHALL be "Battle Rap Emcees | FlipTop, Motus & More: Records & Lyrics". Its description SHALL give the number of emcees in the archive, say they are listed most viewed first and, from page 2, the page number and the last page. When the number is not known the description SHALL leave it out. The structured-data list SHALL give each emcee's name and address.

#### Scenario: Later page
- **WHEN** a search engine opens `/emcees?page=3` and there are 440 emcees
- **THEN** the title ends with "| Page 3" and the description contains "440 emcees" and "Page 3 of 19"

#### Scenario: Named entries
- **WHEN** a search engine reads the structured data of `/emcees`
- **THEN** each of the 24 list entries has an emcee's name and address

### Requirement: Emcee letter page metadata
An emcee letter page SHALL name `/emcees?letter=<letter>` as its canonical address, with its page number from page 2, and be indexable. Its title SHALL be "Battle Rap Emcees Starting With <letter> | FlipTop & More". Its description SHALL name the letter, and SHALL give the number of emcees. It SHALL carry the breadcrumbs Home, Emcees, the letter. A letter with no emcees SHALL answer 404.

#### Scenario: Letter page head
- **WHEN** a search engine opens `/emcees?letter=s` and 42 aliases start with S
- **THEN** the canonical address is `/emcees?letter=s`, the description says 42 emcees and the page is not marked `noindex`

#### Scenario: Empty letter
- **WHEN** a crawler requests `/emcees?letter=x` and no alias starts with X
- **THEN** the response is 404

### Requirement: Emcee sort addresses
`/emcees` SHALL be the only address of the "Most viewed" order. Every page of `/emcees?sort=alias_asc` and `/emcees?sort=alias_desc` SHALL name its own address as canonical and be marked `noindex, follow`.

#### Scenario: Most viewed
- **WHEN** a crawler requests `/emcees?sort=views_desc`
- **THEN** it is redirected once to `/emcees`, which answers 200 and is not marked `noindex`

#### Scenario: Alphabetical order
- **WHEN** a search engine opens `/emcees?sort=alias_asc`
- **THEN** the canonical address is `/emcees?sort=alias_asc` and the page is marked `noindex, follow`

#### Scenario: Reverse order
- **WHEN** a search engine opens `/emcees?sort=alias_desc`
- **THEN** the page is marked `noindex, follow`

### Requirement: Machine-readable dates
Every battle or event date shown on the home, battle, year, event, events list, emcee, venue and league pages SHALL carry the same day in machine-readable form (`2019-08-10`). The day shown and the machine-readable day SHALL both be the calendar day in the Philippines. A missing date SHALL carry none.

#### Scenario: Battle history date
- **WHEN** a search engine reads an emcee's battle held on August 10, 2019
- **THEN** its date carries `2019-08-10`

#### Scenario: Event stored at Philippine midnight
- **WHEN** an event stored as 2019-08-09 16:00 UTC is shown in the events list and on its venue's page
- **THEN** both show August 10, 2019

### Requirement: Events list snippet
The title of `/events` SHALL be "Battle Rap Events | FlipTop, Motus & More: Line-ups & Results". Its description SHALL give the number of events in the archive, the first and last year they were held and, from page 2, the page number and the last page. With a league chosen the number and the years SHALL be that league's. When the number or the years are not known the description SHALL leave them out. The structured-data list SHALL give each event's name and address.

#### Scenario: First page
- **WHEN** a search engine opens `/events` and there are 189 events held from 2010 to 2026
- **THEN** the description contains "189 battle rap events from 2010 to 2026"

#### Scenario: Later page
- **WHEN** a search engine opens `/events?page=3` and there are 189 events
- **THEN** the title ends with "| Page 3" and the description contains "Page 3 of 8"

#### Scenario: Named entries
- **WHEN** a search engine reads the structured data of `/events`
- **THEN** each of the 24 list entries has an event's name and address

#### Scenario: One league
- **WHEN** `/events?league=motus` is opened for a league with 20 events held from 2020 to 2022
- **THEN** the description contains "20 battle rap events from 2020 to 2022"

### Requirement: Filtered events lists
A page of `/events` with a league, with or without a year, or with a sort other than "Newest first", SHALL name its own address as canonical and be marked `noindex, follow`.

#### Scenario: League filter
- **WHEN** a search engine opens `/events?league=motus`
- **THEN** the page is marked `noindex, follow` and its canonical address keeps `league=motus`

#### Scenario: Other sort
- **WHEN** a search engine opens `/events?sort=name_asc`
- **THEN** the page is marked `noindex, follow` and its canonical address is `/events?sort=name_asc`

#### Scenario: Year of one league
- **WHEN** a search engine opens `/events?league=motus&year=2022`
- **THEN** the page is marked `noindex, follow` and its canonical address keeps both the league and the year

### Requirement: Event year page metadata
An event year page without a league SHALL name `/events?year=<year>` as its canonical address, with its page number from page 2, and be indexable. Its title SHALL be "<year> Battle Rap Events | FlipTop & More: Line-ups & Results", and its description SHALL give the year and its number of events. It SHALL carry the breadcrumbs Home, Events, the year and a list of the events it shows. A year with no events, or none by the chosen league, SHALL answer 404.

#### Scenario: Year page head
- **WHEN** a search engine opens `/events?year=2019` and 14 events were held that year
- **THEN** the canonical address is `/events?year=2019`, the description says 14 battle rap events in 2019 and the page is not marked `noindex`

#### Scenario: Year without events
- **WHEN** a crawler requests `/events?year=1999`
- **THEN** the response is 404

### Requirement: Event share image
An event page's preview image SHALL be its poster. The page SHALL state the poster's width and height when its address carries them, and SHALL ask for the large preview only when the poster is known to be wider than tall; otherwise it SHALL ask for the small square preview (`summary`). An event without a poster SHALL use the site's default image with the large preview.

#### Scenario: Portrait poster
- **WHEN** an event whose poster is 640 by 960 is shared
- **THEN** the preview is the small square one, with the image stated as 640 by 960

#### Scenario: Landscape art
- **WHEN** an event whose picture is 1280 by 720 is shared
- **THEN** the preview is the large one, with the image stated as 1280 by 720

### Requirement: Venues list snippet
The description of `/locations` SHALL give the number of venues, the number of regions they are in, the venue that held the most events with its event count, and the most used venue outside that venue's region. Parts that are not known SHALL be left out. The structured data SHALL list every venue on the page, in page order, each as a place with its name, page address and postal address.

#### Scenario: Description
- **WHEN** a search engine opens `/locations` and there are 61 venues in 7 regions, B-Side having held the most events
- **THEN** the description contains "61 venues across 7 regions" and names B-Side with its number of events

#### Scenario: Venue entries
- **WHEN** a search engine reads the structured data of `/locations` showing 61 venues
- **THEN** it finds the breadcrumbs Home and Venues and a list of 61 places, each with a name and an address

### Requirement: Venue on Google Maps in structured data
A venue page SHALL describe an event venue with its name, address, a link to it on Google Maps when known, and its coordinates when known exactly.

#### Scenario: Venue on the map
- **WHEN** a search engine reads the page of a venue whose map is centred on its pin
- **THEN** the venue has a Google Maps link, a latitude and a longitude

#### Scenario: Map moved off its pin
- **WHEN** a venue's stored map was dragged away from the pin
- **THEN** the venue has a Google Maps link and no coordinates

### Requirement: Tournaments list shared picture
The tournaments page's shared picture SHALL be the picture of the first listed tournament whose picture is at least 600 by 315 pixels, with its width and height, and the site image when there is none.

#### Scenario: Newest picture is too small
- **WHEN** Isabuhay 2026's picture is 272 by 151 pixels and Isabuhay 2025's is 900 by 444
- **THEN** the shared picture is Isabuhay 2025's, with width 900 and height 444

### Requirement: Tournament page title
A tournament page's title SHALL name the league (unless the tournament's name already does) and the tournament, followed by "Bracket, Results & Champion" when it has a champion, "Bracket & Results" when only some matches are decided, and "Bracket" otherwise. A title that would pass 70 characters SHALL use a shorter ending, then drop the league.

#### Scenario: Decided tournament
- **WHEN** a search engine reads `/tournaments/isabuhay-2013`
- **THEN** the title is "FlipTop Isabuhay 2013: Bracket, Results & Champion"

#### Scenario: Empty bracket
- **WHEN** no match of Isabuhay 2026 has a winner
- **THEN** the title is "FlipTop Isabuhay 2026: Bracket"

### Requirement: Tournament structured data
A tournament page with dates SHALL describe the tournament as an event with its name, address, description, start and end date, the league as organiser, the venues its battles were held at, and every entrant as a performer with the address of their emcee page. A page with bound battles SHALL also list them in bracket order, each with its name and address. An undated tournament SHALL NOT be described as an event.

#### Scenario: Dated tournament
- **WHEN** a search engine reads `/tournaments/isabuhay-2013`
- **THEN** it finds an event from 8 February 2013 to 21 December 2013, organised by FlipTop, with 16 performers and its venues with their addresses

#### Scenario: Battles
- **WHEN** a search engine reads that page
- **THEN** it finds a list of its 15 battles, opening round first and the final last

#### Scenario: Undated tournament
- **WHEN** Isabuhay 2026 has no bound battles
- **THEN** its page carries breadcrumbs only

### Requirement: Text page breadcrumbs
The about, contact, privacy and terms pages SHALL carry breadcrumbs in structured data: Home, then the page.

#### Scenario: Privacy breadcrumbs
- **WHEN** a search engine reads `/privacy`
- **THEN** it finds the breadcrumbs Home and Privacy policy, the second with the address `/privacy`

### Requirement: Battle videos in the sitemap
Each battle in the battles sitemap that has a YouTube video SHALL carry a video entry with its thumbnail, title, description, player address and publication date, and its duration when known (1 second to 8 hours). The publication date SHALL follow the same order as the battle page's video upload date. The description SHALL NOT name the winner. A battle without a video SHALL be listed without a video entry.

#### Scenario: Battle with a video
- **WHEN** a crawler reads `/sitemaps/battles.xml`
- **THEN** a battle whose video lasts 12 minutes 5 seconds has a video entry with its YouTube thumbnail, the battle's name, a description, the YouTube player address, a publication date and the duration 725

#### Scenario: Duration unknown
- **WHEN** a battle's video has no known duration
- **THEN** its video entry has no duration

#### Scenario: Battle without a video
- **WHEN** a battle has a transcript but no YouTube video
- **THEN** its sitemap entry has an address and a date only

### Requirement: Guide for AI assistants
`/llms.txt` SHALL answer with a plain-text Markdown file in the llms.txt format: the site name as its only first-level heading, a summary as a quote, guidance without second-level headings, then second-level sections made of links. Every link SHALL be a full address on the configured site URL.

#### Scenario: Reading the guide
- **WHEN** an AI assistant requests `/llms.txt`
- **THEN** it gets status 200, a plain-text content type and a file that starts with `# Battle Rap PH`

#### Scenario: Copy of the site on another address
- **WHEN** the site is built with another site URL
- **THEN** every link in the file uses that address

### Requirement: Guide advice
The guide SHALL say what the archive holds, that it is independent and not official, the address pattern of each kind of page, which pages need a browser and what to read instead, that transcripts can contain mistakes and guessed speaker labels, how records are counted, how to cite a battle and a moment in it, and that lyrics belong to their creators.

#### Scenario: Avoiding pages that need a browser
- **WHEN** an assistant without a browser reads the guide
- **THEN** it learns that text search results and watch mode are not in the server's HTML, and that battle pages, year pages, letter pages and sitemaps are

#### Scenario: Citing a line
- **WHEN** an assistant wants to cite a moment 90 seconds into a battle
- **THEN** the guide tells it to link the battle's page with `?t=90`

### Requirement: Guide links from the archive
The guide SHALL link to the main list pages, the text pages and the sitemap, and to every league, tournament (with its champion when decided), battle year page, event year page and emcee letter page. It SHALL also link to the 25 most viewed battles and the 25 most viewed emcees, with each emcee's FlipTop 1v1 record, and state how many battles, emcees, events and venues the archive holds.

#### Scenario: New tournament
- **WHEN** a tournament is added and the cached copy expires
- **THEN** the guide links to its page

#### Scenario: Name with link characters
- **WHEN** a battle's name contains square brackets
- **THEN** its link in the guide still works

### Requirement: Guide caching and failures
The `/llms.txt` response SHALL be cacheable for one hour. When part of the archive cannot be read, the file SHALL leave that part out, still answer 200, and SHALL NOT be cached.

#### Scenario: Archive unreachable
- **WHEN** the archive cannot be read
- **THEN** the guide still answers 200 with its advice and main links, has no empty section, and is not cached

### Requirement: Recounts are not updates
A recount of a battle's YouTube views and likes SHALL NOT change the last-modified date the sitemap gives for the battle or for its year page.

#### Scenario: Battle recounted
- **WHEN** a battle last edited on 1 December is recounted on 25 December
- **THEN** the sitemap still gives 1 December for the battle

### Requirement: Links use the slug address
On every page, a link to a battle, emcee, event, venue, tournament or league that has a slug SHALL use its slug address, never its id address, whether the link is in the page as first served or appears later. A link or an address the site builds that filters a list by league SHALL name the league by its slug.

#### Scenario: Battle list links
- **WHEN** a crawler reads `/battles`
- **THEN** no link's path contains the id of an emcee or event that has a slug

#### Scenario: Record without a slug
- **WHEN** a listed battle's emcee has no slug
- **THEN** the link uses the emcee's id

#### Scenario: Filtered lists linked from a league page
- **WHEN** a crawler reads `/leagues/motus`
- **THEN** its links to the league's events, battles, emcees and tournaments end in `?league=motus`

### Requirement: Unread address settings share a cached page
Names in the query string that a battle, emcee, event, venue, tournament or league page does not read, such as `fbclid` and `utm_source`, SHALL NOT create a separate cached copy of the page. They SHALL stay in the visitor's address, including when an old address redirects to the current one, so visit statistics can read them.

#### Scenario: Two Facebook links to one battle
- **WHEN** `/battles/damsa-vs-towpher` is cached and is then requested with two different `fbclid` values
- **THEN** both requests are answered from the cached copy

#### Scenario: Campaign name beside a page number
- **WHEN** a visitor opens `/battles?page=3&utm_source=facebook`
- **THEN** they get page 3, from the same cached copy as `/battles?page=3`

#### Scenario: Campaign link to an old address
- **WHEN** a visitor opens a battle by its id with `?fbclid=abc` and the battle has a slug
- **THEN** they are redirected to the slug address with `fbclid=abc` still in it

### Requirement: Description of a battle without a video
The search description of a battle with no transcript and no video SHALL say that its video has not been released yet and SHALL NOT invite people to watch it. The page SHALL NOT present itself as a video to link previews.

#### Scenario: Decided battle, video not released
- **WHEN** a search engine or a link preview reads the page of a battle with a winner and no video
- **THEN** the description names the battle, its event and the winner, says the video is not out yet, and the page type is not a video

### Requirement: Opponents in the emcee search snippet
An emcee page's description SHALL name up to 3 of the emcee's opponents before the record ("Battled <A>, <B> & <C>."), leaving out opponents it already names. Opponents SHALL follow the battle history's opponent rules and be ordered by most battles, then most one-on-one battles, then latest battle, then alias. Fewer or none SHALL be named when the description would otherwise pass 300 characters.

#### Scenario: Opponents in the description
- **WHEN** a search engine reads the page of an emcee who battled Sinio three times and Loonie, Apekz and Zaito once each, most recently Loonie, then Apekz
- **THEN** the description contains "Battled Sinio, Loonie & Apekz."

#### Scenario: Royal Rumble after a one-on-one
- **WHEN** an emcee's battles are one 1v1 against Emcee B and a later Royal Rumble with ten others
- **THEN** Emcee B is the first opponent named

#### Scenario: Opponent already named
- **WHEN** an emcee with no description has one battle, against Loonie, and the description already says "Latest: vs Loonie"
- **THEN** Loonie is not named a second time

#### Scenario: Long description
- **WHEN** naming 3 opponents would push the description past 300 characters
- **THEN** fewer opponents are named and the record is not cut off

### Requirement: League-filtered battle and emcee lists
A page of `/battles` or `/emcees` with a league SHALL name its own address as canonical and be marked `noindex, follow`.

#### Scenario: Battles of a league
- **WHEN** a search engine opens `/battles?league=motus`
- **THEN** the page is marked `noindex, follow` and its canonical address keeps `league=motus`

#### Scenario: Emcees of a league
- **WHEN** a search engine opens `/emcees?league=motus`
- **THEN** the page is marked `noindex, follow` and its canonical address keeps `league=motus`

### Requirement: Battle lyrics named in structured data
Every battle page with a transcript SHALL carry structured data describing the page by the same name as its lyrics heading, "<A> vs <B> lyrics & verses" for a one-on-one and the battle's name followed by "lyrics & verses" otherwise, with its address, its description and its emcees. A battle without a transcript SHALL carry none.

#### Scenario: Battle with lyrics
- **WHEN** a search engine reads the page of Poison13 vs Keelan, which has a transcript
- **THEN** it finds a web page named "Poison13 vs Keelan lyrics & verses" about Poison13 and Keelan, and a heading with the same text

#### Scenario: Battle without lyrics
- **WHEN** a search engine reads the page of a battle that has no transcript
- **THEN** no structured data claims it has lyrics

### Requirement: Accolades in the emcee search snippet
An emcee page's description SHALL name up to 3 of the emcee's accolades without emoji ("Accolades: <A>, <B>, <C>.") after the real name and before the opponents, leaving out those it already names. Championships SHALL come first, then accolades that are not a tournament placing, then finalist and semi-finalist placings, each in stored order. Fewer or none SHALL be named when the description would otherwise pass 300 characters.

#### Scenario: Champion
- **WHEN** a search engine reads the page of Loonie, whose accolades are "🥉 Dos Por Dos Semi-Finalist" and "🏆 Isabuhay 2016 Champion"
- **THEN** the description contains "Accolades: Isabuhay 2016 Champion, Dos Por Dos Semi-Finalist."

#### Scenario: Accolade typed by hand
- **WHEN** an emcee has a semi-finalist placing, a finalist placing and "👀 Most Viewed Battle Rapper in the World"
- **THEN** the description names "Most Viewed Battle Rapper in the World" first

#### Scenario: Long description with accolades
- **WHEN** naming every accolade would push the description past 300 characters
- **THEN** fewer accolades are named and the record is not cut off

#### Scenario: No accolades in the description
- **WHEN** a search engine reads the page of an emcee with no accolades
- **THEN** the description does not mention accolades

### Requirement: Accolades in the emcee structured data
The person in an emcee page's structured data SHALL list every accolade the page shows as an award, in stored order and without emoji. An emcee with no accolades SHALL have no awards.

#### Scenario: Awards
- **WHEN** a search engine reads the page of an emcee with the accolades "🥉 Dos Por Dos Semi-Finalist" and "🏆 Isabuhay 2016 Champion"
- **THEN** the person's awards are "Dos Por Dos Semi-Finalist" and "Isabuhay 2016 Champion"

### Requirement: Link preview address
A page's link preview address SHALL be the page's own address on the configured site URL. It SHALL equal the canonical address on every page whose canonical address is its own; a page that names another page as canonical SHALL still give link previews its own address, so a shared link previews the page that was shared.

#### Scenario: Watch page preview
- **WHEN** a link preview reads `/battles/plazma-vs-hallucinate/watch`
- **THEN** its preview address is `/battles/plazma-vs-hallucinate/watch`, its preview title is the watch page's title, and its canonical address stays `/battles/plazma-vs-hallucinate`

#### Scenario: Battle page preview
- **WHEN** a link preview reads `/battles/plazma-vs-hallucinate`
- **THEN** its preview address and canonical address are both `/battles/plazma-vs-hallucinate`

### Requirement: Fallback link preview
A page that sets no preview tags of its own, such as an account page or a page that answers "not found", SHALL still carry a preview title (its own title), a description, and the site's default image with width 1200 and height 630.

#### Scenario: Account page shared
- **WHEN** a link preview reads `/account/settings`
- **THEN** it finds the preview title "Settings | Battle Rap PH", the site description and the default image with its size

#### Scenario: Not-found page shared
- **WHEN** a link preview reads an address that answers "not found"
- **THEN** it finds the preview title "Not found | Battle Rap PH" and the default image

### Requirement: Text page dates follow their text
The last-modified date of the about, contact, privacy and terms pages SHALL be the day their wording last changed. The automated tests SHALL fail when the wording of one of them changes without its recorded date and text being updated. A change of styling alone SHALL NOT ask for a new date.

#### Scenario: Wording changed
- **WHEN** a sentence on the about page changes and nothing else does
- **THEN** the tests fail and say which date to update

#### Scenario: Styling changed
- **WHEN** only the look of the about page changes
- **THEN** the tests pass and the date stays

### Requirement: Every page is listed or left out on purpose
Every page of the website SHALL be both in the sitemap and in the guide for AI assistants, as an address or as the address pattern of its kind, unless it is recorded as left out with a reason. The automated tests SHALL fail for a page that is neither.

#### Scenario: New page forgotten
- **WHEN** a public page is added without a sitemap entry or a mention in the guide
- **THEN** the tests fail and name the page

#### Scenario: Private page
- **WHEN** an account page is recorded as left out with a reason
- **THEN** the tests pass and the page stays out of both files

#### Scenario: Page removed
- **WHEN** a page is removed but its sitemap entry stays
- **THEN** the tests fail and name the address
