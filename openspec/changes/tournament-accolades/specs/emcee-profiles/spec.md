## ADDED Requirements

### Requirement: Accolade badges
The emcee profile SHALL show each of the emcee's accolades as its own badge under their name, in the order stored, wrapping onto more lines when they do not fit. An emcee with no accolades SHALL show no badges and no empty space for them.

#### Scenario: Several accolades
- **WHEN** a visitor opens an emcee with "🏆 Isabuhay 2014 Champion" and "🏆 Isabuhay 2015 Champion"
- **THEN** both are shown as separate badges under the emcee's name

#### Scenario: Phone
- **WHEN** a visitor opens an emcee with more badges than fit across a phone screen
- **THEN** the badges wrap and the page does not scroll sideways

#### Scenario: No accolades
- **WHEN** a visitor opens an emcee with no accolades
- **THEN** no badge is shown
