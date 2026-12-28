# Delta for emcee-profiles

## ADDED Requirements

### Requirement: Accolade badges link to their tournament
On the emcee profile, an accolade badge earned in a tournament of the archive SHALL link to that tournament's page and SHALL be recognisable as a link by pointer, touch and keyboard. An accolade that belongs to no tournament SHALL stay plain text.

#### Scenario: Tournament accolade
- **WHEN** a visitor presses "🥈 Dos Por Dos Squared Finalist" on Caspher's profile
- **THEN** the page of the tournament "Dos Por Dos Squared" opens

#### Scenario: Accolade typed by hand
- **WHEN** an emcee has the accolade "Hall of Fame", which no tournament gives
- **THEN** its badge is shown as plain text without a link

#### Scenario: Renamed tournament
- **WHEN** a tournament is renamed
- **THEN** the renamed accolade still links to that tournament
