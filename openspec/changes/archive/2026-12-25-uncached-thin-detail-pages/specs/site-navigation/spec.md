# Spec Delta

## ADDED Requirements

### Requirement: Detail pages without their main list are not cached
An emcee's battle history, an event's line-up and a venue's events are the main content of their pages. When one of them cannot be read on the server, the answer SHALL be HTTP 500 with the error page and SHALL NOT be cached. A secondary part that cannot be read, such as an event's neighbours, its venue details or a venue's statistics, SHALL NOT fail the page.

#### Scenario: Detail page without its main list
- **WHEN** no copy is cached, an event can be read but its line-up cannot, and a crawler opens the event's page
- **THEN** the answer is 500 with the error page and is not cached

#### Scenario: Detail page without a secondary part
- **WHEN** an event and its line-up can be read but its neighbouring events cannot
- **THEN** the answer is 200 with the line-up

### Requirement: Detail list that fails in the browser
When a visitor moves to an emcee, event or venue page within the site and only its main list cannot be read, the page SHALL still show the rest of its content, with an error and a "Try again" button in the list's place. It SHALL NOT say that nothing is logged, and SHALL NOT show counts taken from the missing list as 0.

#### Scenario: Line-up fails after following a link
- **WHEN** a visitor follows a link to an event and its line-up cannot be read
- **THEN** the page shows the event's name, date and venue, and an error with "Try again" where the line-up belongs

#### Scenario: Trying again
- **WHEN** the visitor presses "Try again" and the line-up can be read
- **THEN** the line-up replaces the error
