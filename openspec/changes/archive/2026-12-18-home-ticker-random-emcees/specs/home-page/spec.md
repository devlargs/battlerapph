## ADDED Requirements

### Requirement: Emcee name ticker
The home page SHALL show a scrolling strip of emcee names below the featured battle. The names SHALL be a random sample of up to 24 emcees drawn from all emcees, picked again on every visit, so any emcee can appear regardless of where their name falls alphabetically. The strip SHALL be hidden when fewer than 7 names are available or the names cannot be loaded, without affecting the rest of the page.

#### Scenario: Names from across the alphabet
- **WHEN** the roster has emcees whose names start with many different letters and a visitor opens the home page
- **THEN** the ticker's names are not limited to one alphabetical range

#### Scenario: New visit, new names
- **WHEN** a visitor reloads the home page
- **THEN** the ticker draws a new random sample

#### Scenario: Small roster
- **WHEN** fewer than 7 emcee names are available
- **THEN** the ticker is not shown and the rest of the home page still loads
