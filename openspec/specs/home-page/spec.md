# home-page Specification

## Purpose
Defines the home page: this month's featured battle, site counts and short previews of recent battles, emcees, events and venues.

## Requirements

### Requirement: Featured battle of the month
The home page SHALL show the battle featured for the current month in Philippine time (UTC+8), with league, matchup, a play link and views, or "No featured battle this month" when none is set. A featured battle that has no video yet SHALL say "No video yet" in place of its views and offer "See the battle" instead of the play link. When the battle has a video, its picture SHALL be shown clearly, with no dark layer over it, at every screen width.

#### Scenario: No feature set
- **WHEN** no battle is featured for the current month
- **THEN** the home page says "No featured battle this month"

#### Scenario: First hours of a new month
- **WHEN** it is 1 March 03:00 in the Philippines (still 28 February in UTC) and both months have a featured battle
- **THEN** the home page shows March's featured battle

#### Scenario: Featured before its video is out
- **WHEN** this month's featured battle has no video yet
- **THEN** the home page shows its league and matchup with "No video yet" and a "See the battle" link

#### Scenario: Picture on a phone
- **WHEN** a visitor opens the home page on a phone and this month's featured battle has a video
- **THEN** the video's picture shows undimmed above the matchup, and tapping it opens the battle

### Requirement: Site counts
The home page SHALL show the total number of battles, emcees, events and venues in the database, counting promo and incomplete records too.

#### Scenario: Counts shown
- **WHEN** a visitor opens the home page
- **THEN** the four totals are shown

#### Scenario: Promo battle counted
- **WHEN** a promo battle is added
- **THEN** the battle total goes up by one

### Requirement: Other previews
The home page SHALL also show the 8 most-watched battles, the 16 most viewed emcees with pictures (most viewed first), the 6 latest events, the most-used venues, and a "Search everything" prompt. The emcees SHALL be in the page as first served, so search engines follow links to them.

#### Scenario: Most watched
- **WHEN** a visitor opens the home page
- **THEN** "Most watched" lists the 8 battles with the most views

#### Scenario: Most viewed emcees
- **WHEN** a search engine reads the home page as first served
- **THEN** "The roster" links the 16 emcees with pictures whose battles have the most views, not the alphabetically first ones

#### Scenario: Popular emcee without a picture
- **WHEN** one of the 16 most viewed emcees has no picture
- **THEN** that emcee is left out and the next most viewed emcee with a picture takes the place, so 16 are still shown

#### Scenario: Latest events
- **WHEN** a visitor opens the home page
- **THEN** "Latest events" lists the 6 newest events

### Requirement: Emcee name ticker
The home page SHALL show a scrolling strip of emcee names below the featured battle. The names SHALL be a random sample of up to 24 emcees drawn from all emcees, picked again on every visit, so any emcee can appear regardless of where their name falls alphabetically. The strip SHALL be hidden when fewer than 7 names are available or the names cannot be loaded, without affecting the rest of the page.

#### Scenario: Names from across the alphabet
- **WHEN** the roster has emcees whose names start with many different letters and a visitor opens the home page
- **THEN** the ticker's names are not limited to one alphabetical range

#### Scenario: New visit, new names
- **WHEN** a visitor reloads the home page
- **THEN** the ticker draws a new random sample

#### Scenario: Small roster
- **WHEN** fewer than 7 emcee names are available
- **THEN** the ticker is not shown and the rest of the home page still loads

### Requirement: Most-used venues
The home page's "Where it went down" band SHALL list up to 8 venues that held 2 or more events, ordered by the number of events held (most first, then by name). Each venue SHALL show its picture, name, province and the number of events it held, and link to its venue page. The band SHALL leave out the venues Undisclosed Location and Baraks, whatever they are renamed to, and the next busiest venues SHALL take their places. The band SHALL also show the total number of venues on file and link to `/locations`. The band SHALL be hidden when no other venue held 2 or more events.

#### Scenario: Busiest venue first
- **WHEN** B-Side held 44 events and TIU Theater held 20
- **THEN** B-Side is listed before TIU Theater, and its tile says "44 events"

#### Scenario: One-off venue left out
- **WHEN** a venue held only 1 event
- **THEN** it is not listed in the band, though it still counts toward the venues on file

#### Scenario: Ties broken by name
- **WHEN** two venues held the same number of events
- **THEN** they are listed alphabetically

#### Scenario: No frequent venues
- **WHEN** no venue held 2 or more events
- **THEN** the band is not shown

#### Scenario: Left-out venues
- **WHEN** Baraks held 15 events and Undisclosed Location held 11, enough to rank among the 8 busiest
- **THEN** neither is listed in the band, the next two busiest venues are, and both still count toward the venues on file and stay on `/locations`

### Requirement: Site statement
The home page SHALL open with a statement of what the site is, above the featured battle: the heading "Philippine battle rap lyrics and transcripts", which SHALL be the page's only top-level heading and the same every month, and two or three sentences naming Battle Rap PH, Battle Rap Philippines, BattleRapPH, FlipTop and other leagues, calling the battles rap battles, with the number of battles and emcees and about how many lines are transcribed. The line count SHALL be an estimate rounded down to the nearest 10,000, and SHALL be left out when it is unknown or lower than that. The sentence with counts SHALL be left out when the counts cannot be loaded. The featured match-up SHALL be a second-level heading whose text reads with spaces around "vs". The footer's description of the site SHALL name Battle Rap Philippines.

#### Scenario: One top-level heading
- **WHEN** a search engine reads the home page while Si7ick vs Ivar is the featured battle
- **THEN** the only top-level heading is "Philippine battle rap lyrics and transcripts" and a second-level heading reads "Si7ick vs Ivar"

#### Scenario: Counts in the statement
- **WHEN** the archive holds 1,366 battles, 440 emcees and an estimated 536,000 lines
- **THEN** the statement says 1,366 battles, 440 emcees and about 530,000 lines

#### Scenario: Counts not loaded
- **WHEN** the site counts cannot be loaded
- **THEN** the statement still shows, without numbers

### Requirement: Home page carries only what it shows
The home page as first served SHALL carry no battles, emcees or events beyond those it lists, nor an emcee's links, hometown, real name or description, and its embedded data SHALL stay under 35 KB before compression. The requests for its data SHALL all start together, none waiting for another's result, and a featured battle that cannot be loaded SHALL NOT stop the rest of the page.

#### Scenario: Embedded data
- **WHEN** the home page's HTML is fetched
- **THEN** its embedded data holds 8 battles, 16 emcees and 6 events in those lists and is under 35 KB before compression

#### Scenario: Slow featured battle
- **WHEN** the server renders the home page and the featured battle takes long to load
- **THEN** the requests for the other parts have already been sent

#### Scenario: Featured battle fails
- **WHEN** the featured battle cannot be loaded and the rest can
- **THEN** the page answers 200 with its other parts

### Requirement: Archive guide
The home page SHALL have an "Inside the archive" section, after the venues and before the search prompt, that explains in plain sentences what a Philippine rap battle is, how to read a battle's lyrics, what an emcee's page and record hold, how events, venues and tournaments are listed, and how to correct a mistake. It SHALL link to the battles, emcees, events, venues, tournaments, leagues, about and contact pages. Its text SHALL be in the page as first served and SHALL NOT need any data to load. It SHALL say that not every battle has a transcript and that transcripts can hold mistakes.

#### Scenario: Read by a search engine
- **WHEN** a search engine reads the home page as first served
- **THEN** it finds the "Inside the archive" section with its full text and links

#### Scenario: Archive data not loaded
- **WHEN** the lists on the home page cannot be loaded
- **THEN** the section still shows

### Requirement: Home page headings
On the home page the names of battles in "Most watched" SHALL be headings. The names of emcees, events and venues in the previews SHALL be links but SHALL NOT be headings.

#### Scenario: Roster names
- **WHEN** a search engine reads "The roster"
- **THEN** "The roster" is a heading and each emcee's name is a link to their page, not a heading

### Requirement: Archive guide layout
In the "Inside the archive" section, the explanation of what a rap battle is SHALL come first and SHALL be set larger than the text of the other topics. Each link to another page SHALL be a row of its own, not part of a sentence.

#### Scenario: Find a page from the guide
- **WHEN** a visitor on a phone looks for the event line-ups in the section
- **THEN** the link is a row of its own, on one line and at least 44 px tall

#### Scenario: Read what a rap battle is
- **WHEN** a visitor reaches the section
- **THEN** the first text they read explains what a rap battle is, in larger type than the topics below it
