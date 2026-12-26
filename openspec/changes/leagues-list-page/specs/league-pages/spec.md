## ADDED Requirements

### Requirement: Leagues list
`/leagues` SHALL list every league in the archive, the one with the most events first and leagues with equally many by name. Each entry SHALL show the league's name, its logo uncropped, its description shortened to a few lines, the years of its first and last event, and how many events, battles and emcees the archive holds for it, counted as on the league's page, and SHALL open that page. A detail the archive does not hold SHALL be left out, and a league without a logo SHALL show a neutral placeholder. The page SHALL show how many leagues there are, and its content SHALL be in the page as first served. When the list cannot be read on the server, the answer SHALL be HTTP 500 with the error page and SHALL NOT be cached.

#### Scenario: Opening the list
- **WHEN** a visitor opens `/leagues` and the archive holds FlipTop and Motus
- **THEN** the page answers 200 and lists FlipTop first, then Motus, each with its number of events, battles and emcees

#### Scenario: Opening a league
- **WHEN** a visitor clicks FlipTop's entry
- **THEN** `/leagues/fliptop` opens

#### Scenario: League with few details
- **WHEN** a league has no description
- **THEN** its entry shows its name, logo and counts without a blank gap or filler text

#### Scenario: League without events
- **WHEN** a league has no events
- **THEN** its entry shows 0 events and no years

#### Scenario: Database unreachable
- **WHEN** no copy is cached, the database cannot be reached and a crawler opens `/leagues`
- **THEN** the answer is 500 with the error page, not an empty list

### Requirement: Leagues list in search
`/leagues` SHALL be indexable with `/leagues` as its canonical address. Its description SHALL give the number of leagues and name the first ones listed. Its structured data SHALL carry the breadcrumbs Home and Leagues, and list every league in page order as an organisation with its name and page address.

#### Scenario: Leagues list in search
- **WHEN** a search engine reads `/leagues` listing FlipTop and Motus
- **THEN** the page is not marked `noindex`, its description names both, and its structured data lists two organisations

### Requirement: League breadcrumbs
A league page's breadcrumbs, on the page and in its structured data, SHALL run Home, Leagues, the league, with Leagues linking to `/leagues`.

#### Scenario: Back to the list
- **WHEN** a visitor on `/leagues/fliptop` clicks Leagues in the breadcrumbs
- **THEN** `/leagues` opens
