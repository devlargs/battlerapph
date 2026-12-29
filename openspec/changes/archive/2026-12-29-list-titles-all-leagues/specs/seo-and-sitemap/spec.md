## MODIFIED Requirements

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

### Requirement: Event year page metadata
An event year page without a league SHALL name `/events?year=<year>` as its canonical address, with its page number from page 2, and be indexable. Its title SHALL be "<year> Battle Rap Events | FlipTop & More: Line-ups & Results", and its description SHALL give the year and its number of events. It SHALL carry the breadcrumbs Home, Events, the year and a list of the events it shows. A year with no events, or none by the chosen league, SHALL answer 404.

#### Scenario: Year page head
- **WHEN** a search engine opens `/events?year=2019` and 14 events were held that year
- **THEN** the canonical address is `/events?year=2019`, the description says 14 battle rap events in 2019 and the page is not marked `noindex`

#### Scenario: Year without events
- **WHEN** a crawler requests `/events?year=1999`
- **THEN** the response is 404
