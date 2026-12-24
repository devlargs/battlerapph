## ADDED Requirements

### Requirement: Served pages have a maximum age
The server SHALL NOT answer with a cached copy of the home page or of a battle, emcee, event, venue, tournament, league or contact page that was rendered more than one hour ago. The about and legal pages, which hold no archive data, SHALL be served for at most one hour past their one-day lifetime, and the sitemap index for at most one hour past its one-hour lifetime.

#### Scenario: Copy past its lifetime but under the limit
- **WHEN** a battle page is requested 20 minutes after its copy was rendered
- **THEN** the server answers at once with that copy and renders a new one for later visits

#### Scenario: Copy past the limit
- **WHEN** a battle page is requested 61 minutes after its copy was rendered
- **THEN** the server renders the page again and answers with the new page

### Requirement: Data delivered with a page is not downloaded again
The website SHALL treat archive data that arrived with a page as current until it is one hour old, the greatest age of a served archive page, and SHALL NOT request it again while loading the page. Data that belongs to a signed-in user SHALL keep a lifetime of at most 5 minutes.

#### Scenario: Battle page from an older copy
- **WHEN** a visitor opens a battle page whose cached copy is 10 minutes old
- **THEN** the browser makes no `web_battle_detail`, `web_event_battles` or `web_battle_emcee_battles` request

#### Scenario: Home page from an older copy
- **WHEN** a visitor opens the home page from a copy that is 4 minutes old
- **THEN** the browser makes no `web_featured_battle` request

#### Scenario: Data past the limit
- **WHEN** a page asks for archive data the browser has held for more than an hour
- **THEN** the data is downloaded again
