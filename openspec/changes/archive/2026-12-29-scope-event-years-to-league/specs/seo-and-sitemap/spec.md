## MODIFIED Requirements

### Requirement: Events list snippet
The title of `/events` SHALL be "Battle Rap Events | Every FlipTop Line-up, Results & Lyrics". Its description SHALL give the number of events in the archive, the first and last year they were held and, from page 2, the page number and the last page. With a league chosen the number and the years SHALL be that league's. When the number or the years are not known the description SHALL leave them out. The structured-data list SHALL give each event's name and address.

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
- **WHEN** `/events?league=<id>` is opened for a league with 20 events held from 2020 to 2022
- **THEN** the description contains "20 battle rap events from 2020 to 2022"

### Requirement: Filtered events lists
A page of `/events` with a league, with or without a year, or with a sort other than "Newest first", SHALL name its own address as canonical and be marked `noindex, follow`.

#### Scenario: League filter
- **WHEN** a search engine opens `/events?league=<id>`
- **THEN** the page is marked `noindex, follow` and its canonical address keeps `league=<id>`

#### Scenario: Other sort
- **WHEN** a search engine opens `/events?sort=name_asc`
- **THEN** the page is marked `noindex, follow` and its canonical address is `/events?sort=name_asc`

#### Scenario: Year of one league
- **WHEN** a search engine opens `/events?league=<id>&year=2022`
- **THEN** the page is marked `noindex, follow` and its canonical address keeps both the league and the year

### Requirement: Event year page metadata
An event year page without a league SHALL name `/events?year=<year>` as its canonical address, with its page number from page 2, and be indexable. Its title SHALL name the year, and its description SHALL give the year and its number of events. It SHALL carry the breadcrumbs Home, Events, the year and a list of the events it shows. A year with no events, or none by the chosen league, SHALL answer 404.

#### Scenario: Year page head
- **WHEN** a search engine opens `/events?year=2019` and 14 events were held that year
- **THEN** the canonical address is `/events?year=2019`, the description says 14 battle rap events in 2019 and the page is not marked `noindex`

#### Scenario: Year without events
- **WHEN** a crawler requests `/events?year=1999`
- **THEN** the response is 404
