# league-pages Specification

## Purpose

Defines the public page of one battle rap league: what it shows about the league and what it tells search engines.

## Requirements

### Requirement: League page
`/leagues/<slug or id>` SHALL show the league's name, picture, description, links to its website and social pages (only those the archive holds, each opening in a new tab), and how many events, battles, emcees and tournaments the archive holds for it. A battle uploaded in parts SHALL count once, and an emcee SHALL count once however many battles they had. Its content SHALL be in the page as first served. A league that does not exist SHALL show the not-found page, and a former slug SHALL redirect permanently to the current one.

#### Scenario: Opening FlipTop
- **WHEN** a visitor opens `/leagues/fliptop`
- **THEN** the page answers 200 and shows FlipTop's description and its number of events, battles, emcees and tournaments

#### Scenario: Unknown league
- **WHEN** a visitor opens `/leagues/no-such-league`
- **THEN** the response is 404 with the not-found page

#### Scenario: Missing details
- **WHEN** a league has no description, picture or links
- **THEN** the page leaves them out without blank placeholders

### Requirement: League highlights
The league page SHALL list the league's 6 most watched battles with their views, its 6 latest events with their dates, and all its tournaments, newest first, with their champions. Each SHALL link to its own page, and a section with nothing to show SHALL be left out. While the visitor hides results, champions SHALL read "Hidden".

#### Scenario: Most watched battles
- **WHEN** a league has more than 6 battles
- **THEN** the page lists the 6 with the most views, most viewed first

#### Scenario: Champion of a tournament
- **WHEN** a completed tournament of the league has a champion and results are not hidden
- **THEN** the tournament's row names the champion and links to the bracket

#### Scenario: Results hidden
- **WHEN** a visitor who hides results opens the league page
- **THEN** each decided champion reads "Hidden"

#### Scenario: League without tournaments
- **WHEN** a league has no tournaments
- **THEN** the page has no tournaments section

### Requirement: League search snippet
A league page's title SHALL be "<league> Battles, Lyrics & Transcripts | Battle Rap PH" and its description SHALL give how many events, battles and emcees the archive holds. The page SHALL be indexable with `/leagues/<slug>` as its canonical address, and SHALL carry breadcrumbs and describe the league as an organisation with its address on this site, description, picture, founders and official links when known.

#### Scenario: FlipTop in search
- **WHEN** a search engine reads `/leagues/fliptop`
- **THEN** the title is "FlipTop Battles, Lyrics & Transcripts | Battle Rap PH", the page is not marked `noindex`, and it finds breadcrumbs and an organisation named FlipTop
