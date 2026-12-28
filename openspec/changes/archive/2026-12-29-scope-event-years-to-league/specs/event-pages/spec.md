## MODIFIED Requirements

### Requirement: Event list
`/events` SHALL list events 24 per page and read `q`, `page`, `league` (empty for all), `sort` and `year` (four digits, default none) from the URL. Sorts SHALL be "Newest first" (`date_desc`, default), "Oldest first", "Most viewed" (`views_desc`), "A → Z" and "Z → A". When `year` is set only that year's events SHALL be listed, newest first, narrowed to `league` when one is set, and the text query and the sort SHALL be dropped from the address. Searching, or picking a league or a sort, on a year page SHALL return to every year.

#### Scenario: League filter
- **WHEN** a visitor picks a league in the league dropdown
- **THEN** only that league's events are listed, from page 1

#### Scenario: Year address
- **WHEN** a visitor opens `/events?year=2019&sort=name_asc`
- **THEN** the address becomes `/events?year=2019` and only events held in 2019 are listed, newest first

#### Scenario: Searching from a year page
- **WHEN** a visitor on `/events?year=2019` types "ahon" in the filter box
- **THEN** events of every year matching "ahon" are listed

#### Scenario: Most viewed events
- **WHEN** a visitor picks "Most viewed" on `/events`
- **THEN** the address becomes `/events?sort=views_desc` and the event whose battles have the most YouTube views in total is listed first

#### Scenario: Most viewed in one league
- **WHEN** a visitor picks a league and then "Most viewed"
- **THEN** only that league's events are listed, most viewed first

#### Scenario: Year of one league
- **WHEN** a visitor opens `/events?league=<id>&year=2022`
- **THEN** only that league's events held in 2022 are listed, newest first

#### Scenario: Another league from a year page
- **WHEN** a visitor on a league's 2022 page picks another league
- **THEN** that league's events of every year are listed, from page 1

### Requirement: Events by year
The events list SHALL link, above the events and when not searching, to one page per year that has events, newest first, each with its number of events, and to the whole list. With a league chosen the links SHALL cover only the years that league held events, each with that league's number of events, and SHALL keep the league. The links SHALL be in the page as first served, and the year being viewed SHALL be marked, or the link to the whole list when every year is shown newest first. Years SHALL follow the event's date in the Philippines; an event without a date SHALL be in no year. A year page's heading SHALL name the year.

#### Scenario: Year links
- **WHEN** a visitor opens `/events` and events were held in every year from 2010 to 2026
- **THEN** 17 year links are shown above the events, 2026 first

#### Scenario: Year page
- **WHEN** a visitor opens the 2019 page and 14 events were held that year
- **THEN** those 14 events are listed and the 2019 link is marked as the current one

#### Scenario: Event on New Year's Day
- **WHEN** an event is stored as 2018-12-31 17:00 UTC
- **THEN** it is listed under 2019

#### Scenario: Reaching any event
- **WHEN** a crawler starts at `/events` and follows links in the served pages
- **THEN** every event with a date is at most 3 clicks away

#### Scenario: Years of one league
- **WHEN** a visitor picks Motus, whose first event was in 2020, in the league dropdown
- **THEN** no year before 2020 is shown, and each year's number counts only Motus events

#### Scenario: Picking a year with a league chosen
- **WHEN** a visitor with Motus chosen picks 2022
- **THEN** the Motus events of 2022 are listed, as many as the link said, and Motus is still chosen

#### Scenario: Back to every year of a league
- **WHEN** a visitor on the Motus 2022 page picks "All"
- **THEN** every Motus event is listed and "All" is marked
