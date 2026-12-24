# maintenance-mode Specification

## Purpose
Lets the public site be taken offline behind a maintenance notice. Each deployment chooses with a build setting, and maintenance is on unless that setting turns it off.

## Requirements

### Requirement: Maintenance switch per deployment
Maintenance mode SHALL be off only when the deployment's `VITE_MAINTENANCE_MODE` setting is `false` (ignoring case and surrounding spaces); when the setting is missing or has any other value, maintenance mode SHALL be on.

#### Scenario: Staging with maintenance off
- **WHEN** a deployment is built with `VITE_MAINTENANCE_MODE=false`
- **THEN** its pages are served normally

#### Scenario: Setting missing
- **WHEN** a deployment is built without `VITE_MAINTENANCE_MODE`
- **THEN** every page answers with the maintenance notice

### Requirement: Maintenance page
The maintenance notice SHALL show "Down for maintenance" and "We'll be right back" and use the title "Down for maintenance | Battle Rap PH". It SHALL NOT ask search engines not to index the address it is shown on.

#### Scenario: Viewing the notice
- **WHEN** a visitor opens any page while maintenance mode is on
- **THEN** the maintenance notice is shown in the visitor's theme

### Requirement: Maintenance page hidden when the site is up
While maintenance mode is off, `/maintenance` SHALL redirect to the home page.

#### Scenario: Notice after maintenance ends
- **WHEN** maintenance mode is off and a visitor opens `/maintenance`
- **THEN** they are redirected to `/`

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
