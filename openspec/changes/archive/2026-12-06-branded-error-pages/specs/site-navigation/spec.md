# Spec Delta

## ADDED Requirements

### Requirement: Not-found page
An address that matches no page, or a battle, emcee, event or venue that does not exist, SHALL show a "Page not found" message inside the site's header and footer with a link back to the home page, and SHALL answer with HTTP 404.

#### Scenario: Unknown battle
- **WHEN** a visitor opens `/battles/does-not-exist`
- **THEN** the response is 404 and the page shows the header, a "Page not found" message with a link home, and the footer

#### Scenario: Unknown address
- **WHEN** a visitor opens `/no-such-page`
- **THEN** the response is 404 and the page shows the header, the "Page not found" message and the footer

### Requirement: Error page
When a page fails to load (for example the database is unreachable), the site SHALL show a "Something went wrong" message inside the header and footer, with a "Try again" button that reloads the page's data and a link home, and SHALL answer with HTTP 500 when rendered on the server.

#### Scenario: Database unreachable
- **WHEN** a visitor opens a battle page while the database cannot be reached
- **THEN** the response is 500 and the page shows the header, the "Something went wrong" message with "Try again" and a home link, and the footer

### Requirement: Error details stay hidden
The error page SHALL NOT show the error's message, code or stack to the visitor; the error SHALL be written to the log instead.

#### Scenario: Database error text
- **WHEN** a page fails with the error "connect ECONNREFUSED"
- **THEN** the page does not contain "ECONNREFUSED" and the error is logged
