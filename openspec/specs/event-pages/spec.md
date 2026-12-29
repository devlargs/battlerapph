# event-pages Specification

## Purpose
Defines the public event list and event pages showing each event's card of battles.

## Requirements

### Requirement: Event list
`/events` SHALL list events 24 per page and read `q`, `page`, `league` (a league's slug, empty for all), `sort` and `year` (four digits, default none) from the URL. Sorts SHALL be "Newest first" (`date_desc`, default), "Oldest first", "Most viewed" (`views_desc`), "A → Z" and "Z → A". When `year` is set only that year's events SHALL be listed, newest first, narrowed to `league` when one is set, and the text query and the sort SHALL be dropped from the address. Searching, or picking a league or a sort, on a year page SHALL return to every year.

#### Scenario: League filter
- **WHEN** a visitor picks a league in the league dropdown
- **THEN** only that league's events are listed, from page 1, and the address carries the league's slug, such as `/events?league=motus`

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
- **WHEN** a visitor opens `/events?league=motus&year=2022`
- **THEN** only Motus events held in 2022 are listed, newest first

#### Scenario: Another league from a year page
- **WHEN** a visitor on a league's 2022 page picks another league
- **THEN** that league's events of every year are listed, from page 1

### Requirement: Event matching
Event search SHALL match names or slugs containing the query, then close spellings of the name.

#### Scenario: Partial name
- **WHEN** a visitor types part of an event name
- **THEN** that event is listed

### Requirement: Event cards
The event list SHALL lay events out as a grid of cards, two across on phones and more on wider screens. Each event card SHALL show picture, league, name and date, and, when the event has a venue, a link to it that reads as the venue's name. Under "Most viewed" each card SHALL also show the event's views when above 0. When filters match nothing the list SHALL offer "Clear filters".

#### Scenario: Clearing filters
- **WHEN** a visitor clicks "Clear filters" on an empty result
- **THEN** the query and league filter are removed

#### Scenario: Card grid
- **WHEN** a visitor opens `/events` on a phone
- **THEN** events are shown as cards two across, each with its picture, league, name and date

#### Scenario: Opening an event from its card
- **WHEN** a visitor clicks anywhere on an event card outside the venue link
- **THEN** that event's page opens

#### Scenario: Venue named on the card
- **WHEN** an event held at "The TakeOver Lounge" is listed
- **THEN** its card has a link reading "The TakeOver Lounge" to that venue's page

#### Scenario: Views on the card
- **WHEN** a visitor sorts events by "Most viewed"
- **THEN** each card with views shows its total, and the other sorts show none

### Requirement: Event page
`/events/<id or slug>` SHALL show the event's date, location, number of battles, and its battles with thumbnail, matchup and views (when above 0), or "No battles logged yet". The location SHALL link to its venue page, as a link in the page as first served. When the event has a poster, the page SHALL show the whole poster, uncropped and at its own proportions, and activating it SHALL open the poster full size over the page until the visitor closes it.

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

The event page SHALL offer "Suggest a correction" in its header, a form where the visitor picks which fact is wrong ("Event name", "League", "Date", "Venue", "Poster", "Battles on the card" or "Something else"), sees what is listed now for that fact, and describes the fix in free text. For "Venue" the form SHALL offer every venue of the archive in a list, A to Z, without the one listed now, and end it with "Something else", which SHALL bring the free text so a venue the archive does not have can be named. Nothing SHALL be sent until a venue is picked or written. A picked venue SHALL be stored as "Venue: <name>". When the venues cannot be loaded, the form SHALL say so and still offer "Something else". Sending SHALL need a signed-in account and a passing reCAPTCHA check, and SHALL store a pending event feedback item with the field `facts` whose content starts with the fact's name. Signed-out visitors SHALL be able to open the form and write; the send button SHALL open sign-in and keep the draft. A description that is empty or longer than 1,000 characters SHALL NOT be sent. "Your feedback" in settings SHALL label it "Event · Facts" and link to the event.

#### Scenario: Reporting a wrong venue

- **WHEN** a signed-in fan opens "Suggest a correction" on an event page, picks "Venue", then "Something else", writes "It was at Tondo Covered Court" and sends it
- **THEN** a pending event feedback item with field `facts` and content "Venue: It was at Tondo Covered Court" is stored, and the form says it was sent for review with a link to the Feedbacks page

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

#### Scenario: Picking a venue of the archive

- **WHEN** a signed-in fan picks "Venue" on an event listed at Baraks, picks "Tiu Theater" and sends it
- **THEN** a pending event feedback item with content "Venue: Tiu Theater" is stored, and Baraks was not among the venues offered

#### Scenario: Venues cannot be loaded

- **WHEN** the fan picks "Venue" and the venues cannot be loaded
- **THEN** the form says so, and picking "Something else" lets the fan write the venue and send it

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

### Requirement: Event results
Each battle on an event page SHALL state its result in words, "<winners> def. <the others>", or its match-up when no result is recorded, with each emcee linking to their profile. The results SHALL be in the page as first served. While Hide results is on and the visitor has not revealed them, every battle SHALL show its match-up only, results SHALL NOT be visible at any moment while the page loads, and a button SHALL reveal them when at least one is recorded.

#### Scenario: Recorded result
- **WHEN** a visitor opens Unibersikulo 7, where Mhot beat Batas
- **THEN** that battle reads "Mhot def. Batas"

#### Scenario: Team battle
- **WHEN** Loonie and Abra beat Shehyee and Smugglaz
- **THEN** the battle reads "Loonie & Abra def. Shehyee & Smugglaz"

#### Scenario: No recorded result
- **WHEN** a battle has no recorded winner
- **THEN** it reads as its match-up, "Batas vs Mhot"

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on opens an event with recorded results
- **THEN** no winner is named until they press "Reveal results"

### Requirement: Event introduction
An event page with battles SHALL introduce the event in words: its league, date, venue, number of battles and emcees, and its most viewed battle when views are recorded. The introduction SHALL be in the page as first served and SHALL NOT name a winner.

#### Scenario: Introduction
- **WHEN** a visitor opens Unibersikulo 7 with 7 battles between 14 emcees
- **THEN** the page says it was a FlipTop battle rap event on August 10, 2019 at TIU Theater with 7 battles and 14 emcees, and names the most viewed battle

### Requirement: Previous and next event
An event page SHALL link to the same league's event before it and after it by date, each with its name and date, in the page as first served. Events on the same day SHALL follow each other by name. A side with no event SHALL be left out.

#### Scenario: Middle event
- **WHEN** a visitor opens a FlipTop event held between two others
- **THEN** "Previous event" links to the earlier one and "Next event" to the later one

#### Scenario: Two days on one date
- **WHEN** Ahon 14 Day 1 and Ahon 14 Day 2 are stored on the same date
- **THEN** the next event after Day 1 is Day 2

#### Scenario: Latest event
- **WHEN** a visitor opens the league's latest event
- **THEN** only "Previous event" is shown

### Requirement: Order of an event's battles
An event page SHALL list its battles by YouTube views, most viewed first, then by name. A battle with no recorded views SHALL count as 0. The page's structured list of battles SHALL use the same order.

#### Scenario: Most viewed battle first
- **WHEN** a visitor opens an event whose battles have 50,000, 2,000,000 and 300,000 views
- **THEN** they are listed in the order 2,000,000, 300,000, 50,000

#### Scenario: Battles without views
- **WHEN** two battles of an event have no recorded views
- **THEN** they are listed after every battle with views, in name order

### Requirement: Main event on the event page
An event page SHALL mark the event's main event battle with the label "Main event" beside its name in the lineup, in the page as first served. No other battle SHALL carry the label, and an event with no main event SHALL show none. The label SHALL NOT change the order of the battles and SHALL stay visible when results are hidden.

#### Scenario: Event with a main event
- **WHEN** a visitor opens an event whose main event is its second most viewed battle
- **THEN** that battle is still listed second and is the only one labelled "Main event"

#### Scenario: Event without a main event
- **WHEN** a visitor opens an event with no main event set
- **THEN** no battle is labelled "Main event"

### Requirement: Event note
An event page SHALL show the event's note, labelled "Note", with its date, venue and number of battles, in the page as first served. The note SHALL be shown as plain text with its line breaks kept. An event without a note SHALL show neither the label nor an empty space for it.

#### Scenario: Event with a note
- **WHEN** a visitor opens an event whose note is "Exact date unknown. Held sometime in March 2011."
- **THEN** that text is shown under the event's date, venue and number of battles, labelled "Note"

#### Scenario: Event without a note
- **WHEN** a visitor opens an event that has no note
- **THEN** no "Note" label is shown

#### Scenario: Markup in a note
- **WHEN** a note contains "<b>March</b>"
- **THEN** the page shows those characters as typed

### Requirement: Event views
An event's views SHALL be the YouTube views of all its battles added up, every part of a split battle included. "Most viewed" SHALL list the highest total first, and events without views last, newest first. The event page SHALL show the event's views next to its date, venue and number of battles, or "None yet" when there are none.

#### Scenario: Views on the event page
- **WHEN** a visitor opens an event whose battles have 2,000,000 and 50,000 views
- **THEN** the page shows 2,050,000 views for the event

#### Scenario: Event without views
- **WHEN** a visitor opens an event whose battles have no counted views
- **THEN** its views read "None yet"

### Requirement: Incomplete events are hidden
An event that an admin has not marked complete SHALL NOT be shown on the website: not in the events list, search, filters, years, previous and next links, sitemap or site totals, nor in a league's, venue's or emcee's events or event counts. Its page SHALL answer "Event not found" like an unknown event. Its battles SHALL stay on the website and show no event (no name, link, date or venue), keeping their league; pages that list battles by event year SHALL leave them out.

#### Scenario: Event page
- **WHEN** a visitor opens the page of an event that is not complete
- **THEN** the page says the event was not found and answers 404

#### Scenario: Lists and sitemap
- **WHEN** an event is not complete
- **THEN** it is not on /events, in search results, in the sitemap, or counted on its league's or venue's page

#### Scenario: Battle of an incomplete event
- **WHEN** a visitor opens a battle whose event is not complete
- **THEN** the battle page shows its emcees and league but no event, date or venue, and has no link to the event

#### Scenario: Event marked complete
- **WHEN** an admin marks the event complete
- **THEN** it and its details appear on the website again
