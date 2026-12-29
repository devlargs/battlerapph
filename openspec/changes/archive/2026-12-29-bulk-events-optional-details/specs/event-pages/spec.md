## ADDED Requirements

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
