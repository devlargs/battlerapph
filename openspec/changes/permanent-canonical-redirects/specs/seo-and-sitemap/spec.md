# Spec Delta

## ADDED Requirements

### Requirement: Canonical host
A request whose host starts with `www.` SHALL answer 301 to the same path and query on the host without `www.`, over https.

#### Scenario: www address
- **WHEN** a visitor requests `https://www.battlerapph.com/battles?page=2`
- **THEN** the response is 301 to `https://battlerapph.com/battles?page=2`

### Requirement: Canonical page addresses
A GET or HEAD request for a page whose path has a trailing slash, repeated slashes or capital letters SHALL answer one 301 to the lower-case path without them, keeping the query. Paths whose last segment has a file extension, and asset and server-call paths, SHALL be left as they are.

#### Scenario: Trailing slash
- **WHEN** a crawler requests `/battles/`
- **THEN** the response is 301 to `/battles`

#### Scenario: Capital letters in a slug
- **WHEN** a visitor opens `/battles/Damsa-vs-Towpher`
- **THEN** the response is 301 to `/battles/damsa-vs-towpher`, which answers 200

#### Scenario: Repeated slashes stay on https
- **WHEN** a crawler requests `https://battlerapph.com//battles`
- **THEN** the response is one 301 to `/battles` on the same host and scheme

#### Scenario: Files are untouched
- **WHEN** a browser requests `/assets/main-AbC123.js` or `/sitemap.xml`
- **THEN** no redirect is made

### Requirement: Permanent clean-up redirects
The redirect that removes spelled-out default search settings from an address SHALL be permanent (301). Redirects to a different path, such as to the maintenance page, SHALL stay temporary.

#### Scenario: Default page number
- **WHEN** a crawler requests `/battles?page=1`
- **THEN** the response is 301 to `/battles`

#### Scenario: Maintenance redirect
- **WHEN** maintenance mode is on and a visitor opens `/battles`
- **THEN** the redirect to `/maintenance` is 307
