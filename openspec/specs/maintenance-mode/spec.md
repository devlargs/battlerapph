# maintenance-mode Specification

## Purpose
Lets the public site be taken offline behind a maintenance notice. The switch is set in the site's code and is currently on.

## Requirements

### Requirement: All pages redirect while in maintenance
While maintenance mode is on, every public page other than `/maintenance` SHALL redirect to `/maintenance`.

#### Scenario: Visiting a battle during maintenance
- **WHEN** maintenance mode is on and a visitor opens `/battles`
- **THEN** they are redirected to `/maintenance`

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
