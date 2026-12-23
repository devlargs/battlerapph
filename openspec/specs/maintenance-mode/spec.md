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
- **THEN** every page redirects to `/maintenance`

### Requirement: All pages redirect while in maintenance
While maintenance mode is on, every public page other than `/maintenance`, `/privacy`, `/terms` and the files under `/.well-known/` SHALL redirect to `/maintenance`.

#### Scenario: Visiting a battle during maintenance
- **WHEN** maintenance mode is on and a visitor opens `/battles`
- **THEN** they are redirected to `/maintenance`

#### Scenario: Privacy policy during maintenance
- **WHEN** maintenance mode is on and someone opens `/privacy`
- **THEN** the privacy policy is shown without a redirect

#### Scenario: App link file during maintenance
- **WHEN** maintenance mode is on and a client requests `/.well-known/assetlinks.json`
- **THEN** it receives the JSON file without a redirect

### Requirement: Maintenance page
The maintenance page SHALL show "Down for maintenance" and "We'll be right back", use the title "Down for maintenance | Battle Rap PH", and ask search engines not to index it.

#### Scenario: Viewing the notice
- **WHEN** a visitor lands on `/maintenance` while maintenance mode is on
- **THEN** the maintenance notice is shown

### Requirement: Maintenance page hidden when the site is up
While maintenance mode is off, `/maintenance` SHALL redirect to the home page.

#### Scenario: Notice after maintenance ends
- **WHEN** maintenance mode is off and a visitor opens `/maintenance`
- **THEN** they are redirected to `/`
