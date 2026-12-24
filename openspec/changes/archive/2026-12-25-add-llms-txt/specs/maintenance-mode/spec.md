# Spec Delta

## MODIFIED Requirements

### Requirement: Pages answer 503 while in maintenance
While maintenance mode is on, every public address other than `/privacy`, `/terms`, `/robots.txt`, `/llms.txt`, the sitemaps and the files under `/.well-known/` SHALL answer with HTTP 503, a `Retry-After` header and the maintenance notice, on the requested address and without a redirect. The answer SHALL NOT be cached. Following a link from an exempt page to any other page SHALL show the notice too.

#### Scenario: Visiting a battle during maintenance
- **WHEN** maintenance mode is on and a visitor opens `/battles`
- **THEN** the answer is 503 with `Retry-After` and no `Location`, and shows the maintenance notice

#### Scenario: Privacy policy during maintenance
- **WHEN** maintenance mode is on and someone opens `/privacy`
- **THEN** the privacy policy is shown with status 200

#### Scenario: Leaving the privacy policy during maintenance
- **WHEN** maintenance mode is on and a visitor on `/privacy` follows the link home
- **THEN** the maintenance notice is shown at `/`

#### Scenario: App link file during maintenance
- **WHEN** maintenance mode is on and a client requests `/.well-known/assetlinks.json`
- **THEN** it receives the JSON file without a redirect

#### Scenario: Robots file during maintenance
- **WHEN** maintenance mode is on and a crawler requests `/robots.txt`
- **THEN** it receives the usual rules with status 200

#### Scenario: Guide for AI assistants during maintenance
- **WHEN** maintenance mode is on and an AI assistant requests `/llms.txt`
- **THEN** it receives the guide with status 200
