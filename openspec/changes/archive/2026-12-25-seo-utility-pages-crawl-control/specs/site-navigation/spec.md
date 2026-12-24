# site-navigation Delta

## ADDED Requirements

### Requirement: Failed pages are not cached
When the main content of a page cannot be read on the server, including the main list of the home page and of the battles, emcees, events, venues and tournaments pages, the server SHALL answer with HTTP 500 and the error page. A page whose content throws while it is rendered SHALL answer with HTTP 500 too. A HEAD request SHALL answer with the same status as GET. An answer of 500 or above SHALL NOT be cached, so the next request renders the page again. A secondary part that cannot be read SHALL NOT fail the page.

#### Scenario: List page while the database is down
- **WHEN** a crawler opens `/battles`, no copy is cached and the database cannot be reached
- **THEN** the answer is 500 with the error page, not an empty list

#### Scenario: Page that breaks while rendering
- **WHEN** a page's content throws while the server renders it, and the page is requested twice
- **THEN** both answers are 500 and the page is rendered each time

#### Scenario: Status of a HEAD request
- **WHEN** a client sends HEAD for `/no-such-page`
- **THEN** the answer is 404

#### Scenario: Database back
- **WHEN** the database is reachable again and `/battles` is requested
- **THEN** the answer is 200 with the battles listed

### Requirement: Browse links on fallback pages
The not-found and error pages SHALL link to the battles, emcees, events, tournaments and venues lists.

#### Scenario: Browsing on from a missing page
- **WHEN** a visitor opens `/no-such-page`
- **THEN** the page links to Battles, Emcees, Events, Tournaments and Venues

### Requirement: No debug page in production
A production build SHALL answer `/debug` with the not-found page and HTTP 404.

#### Scenario: Debug address on the live site
- **WHEN** anyone opens `/debug` on the live site
- **THEN** the answer is 404 and no configuration value is shown on the page
