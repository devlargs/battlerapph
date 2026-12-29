## ADDED Requirements

### Requirement: Incomplete venues are hidden
A venue whose Complete switch is off SHALL NOT be shown on the public website. It SHALL be left out of the `/locations` list and its total, the home page's top venues, the sitemap and the site's venue count. Its page SHALL answer "Venue not found" like an unknown venue. Event, battle, emcee and tournament pages, event lists and search results SHALL show an event held there as having no venue recorded, with no venue name, link or address. The admin console SHALL keep listing every venue.

#### Scenario: Venue list
- **WHEN** a venue is not complete
- **THEN** `/locations` does not list it and its total does not count it

#### Scenario: Venue page
- **WHEN** someone opens the page of a venue that is not complete
- **THEN** the page says "Venue not found" and answers 404

#### Scenario: Event held there
- **WHEN** a visitor opens an event or one of its battles whose venue is not complete
- **THEN** no venue name, address or venue link is shown for it

#### Scenario: Sitemap
- **WHEN** a crawler reads the venue sitemap
- **THEN** it lists only complete venues

#### Scenario: Venue completed
- **WHEN** an admin switches a venue's Complete on
- **THEN** it appears on the list, its page and the events held there again
