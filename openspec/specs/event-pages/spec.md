# event-pages Specification

## Purpose
Defines the public event list and event pages showing each event's card of battles.

## Requirements

### Requirement: Event list
`/events` SHALL list events 24 per page and read `q`, `page`, `league` (empty for all), `sort` and `year` (four digits, default none) from the URL. Sorts SHALL be "Newest first" (`date_desc`, default), "Oldest first", "A → Z" and "Z → A". When `year` is set only that year's events SHALL be listed, newest first, and every other setting except the page SHALL be dropped from the address. Searching, or picking a league or a sort, on a year page SHALL return to the whole list.

#### Scenario: League filter
- **WHEN** a visitor picks a league in the league dropdown
- **THEN** only that league's events are listed, from page 1

#### Scenario: Year address
- **WHEN** a visitor opens `/events?year=2019&sort=name_asc`
- **THEN** the address becomes `/events?year=2019` and only events held in 2019 are listed, newest first

#### Scenario: Searching from a year page
- **WHEN** a visitor on `/events?year=2019` types "ahon" in the filter box
- **THEN** events of every year matching "ahon" are listed

### Requirement: Event matching
Event search SHALL match names or slugs containing the query, then close spellings of the name.

#### Scenario: Partial name
- **WHEN** a visitor types part of an event name
- **THEN** that event is listed

### Requirement: Event cards
The event list SHALL lay events out as a grid of cards, two across on phones and more on wider screens. Each event card SHALL show picture, league, name and date, and a link to its venue when the event has one. When filters match nothing the list SHALL offer "Clear filters".

#### Scenario: Clearing filters
- **WHEN** a visitor clicks "Clear filters" on an empty result
- **THEN** the query and league filter are removed

#### Scenario: Card grid
- **WHEN** a visitor opens `/events` on a phone
- **THEN** events are shown as cards two across, each with its picture, league, name and date

#### Scenario: Opening an event from its card
- **WHEN** a visitor clicks anywhere on an event card outside the venue link
- **THEN** that event's page opens

### Requirement: Event page
`/events/<id or slug>` SHALL show the event's date, location, number of battles, and its battles by name with thumbnail, matchup and views (when above 0), or "No battles logged yet". The location SHALL link to its venue page, as a link in the page as first served. When the event has a poster, the page SHALL show the whole poster, uncropped and at its own proportions, and activating it SHALL open the poster full size over the page until the visitor closes it.

#### Scenario: Event without battles
- **WHEN** a visitor opens an event with no battles
- **THEN** the page says "No battles logged yet"

#### Scenario: Opening the venue
- **WHEN** a visitor clicks the location on an event page
- **THEN** that venue's page opens

#### Scenario: Wide poster
- **WHEN** a visitor opens an event whose poster is wider than it is tall
- **THEN** the whole poster is visible, with no part cut off

#### Scenario: Viewing the poster full size
- **WHEN** a visitor clicks or taps the poster
- **THEN** the poster opens full size over the page, and Escape or the close button returns to the page

#### Scenario: Event without a poster
- **WHEN** a visitor opens an event that has no poster
- **THEN** a placeholder shows in its place and nothing opens when it is clicked

### Requirement: Suggesting an event correction

The event page SHALL offer "Suggest a correction" in its header, a form where the visitor picks which fact is wrong ("Event name", "League", "Date", "Venue", "Poster", "Battles on the card" or "Something else"), sees what is listed now for that fact, and describes the fix in free text. Sending SHALL need a signed-in account and a passing reCAPTCHA check, and SHALL store a pending event feedback item with the field `facts` whose content starts with the fact's name. Signed-out visitors SHALL be able to open the form and write; the send button SHALL open sign-in and keep the draft. A description that is empty or longer than 1,000 characters SHALL NOT be sent. "Your feedback" in settings SHALL label it "Event · Facts" and link to the event.

#### Scenario: Reporting a wrong venue

- **WHEN** a signed-in fan opens "Suggest a correction" on an event page, picks "Venue", writes "It was at Tondo Covered Court" and sends it
- **THEN** a pending event feedback item with field `facts` and content "Venue: It was at Tondo Covered Court" is stored, and the form says it was sent for review with a link to the settings page

#### Scenario: Seeing what is listed

- **WHEN** the fan picks "Date"
- **THEN** the form shows the event's date as it appears on the page as what is listed now

#### Scenario: Nothing recorded

- **WHEN** the event has no venue and the fan picks "Venue"
- **THEN** the form shows "Not recorded" as what is listed now

#### Scenario: Signed out

- **WHEN** a signed-out visitor writes a correction and presses the send button
- **THEN** sign-in opens and the text is still there afterwards

#### Scenario: In settings

- **WHEN** the fan opens "Your feedback" after sending an event correction
- **THEN** the item reads "Event · Facts" with the event's name, linking to the event page

### Requirement: Events by year
The events list SHALL link, above the events and when not searching, to one page per year that has events, newest first, each with its number of events, and to the whole list. The links SHALL be in the page as first served, and the year being viewed SHALL be marked. Years SHALL follow the event's date in the Philippines; an event without a date SHALL be in no year. A year page's heading SHALL name the year.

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
