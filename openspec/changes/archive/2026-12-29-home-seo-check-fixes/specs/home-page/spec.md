## ADDED Requirements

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
