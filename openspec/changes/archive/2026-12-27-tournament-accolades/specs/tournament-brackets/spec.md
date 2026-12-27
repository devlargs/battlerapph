## ADDED Requirements

### Requirement: Tournament accolades
A tournament's results SHALL be kept in its emcees' accolades: each emcee on the winning side of the final SHALL have "🏆 <tournament name> Champion", each emcee on its losing side "🥈 <tournament name> Finalist", and each emcee on the losing side of a semifinal "🥉 <tournament name> Semi-Finalist". An accolade SHALL be added as soon as the match that earns it has a winner, and only once.

#### Scenario: Final decided
- **WHEN** an admin picks Aklas as the winner of the Isabuhay 2013 final against BLKD
- **THEN** Aklas's accolades include "🏆 Isabuhay 2013 Champion" and BLKD's include "🥈 Isabuhay 2013 Finalist"

#### Scenario: Semifinal decided
- **WHEN** an admin picks the winner of an Isabuhay 2013 semifinal that Sinio lost
- **THEN** Sinio's accolades include "🥉 Isabuhay 2013 Semi-Finalist" and the winner gets no accolade yet

#### Scenario: Team tournament
- **WHEN** Shehyee and Smugglaz win the final of the 2 on 2 tournament "Dos Por Dos"
- **THEN** both have "🏆 Dos Por Dos Champion"

#### Scenario: Accolade already there
- **WHEN** a result earns an accolade the emcee already has
- **THEN** it is listed once

### Requirement: Tournament accolades follow the bracket
An accolade SHALL be removed when a changed or cleared result no longer earns it. Renaming a tournament SHALL rename its accolades, and deleting it SHALL remove them. No other accolade SHALL be changed.

#### Scenario: Result corrected
- **WHEN** an admin changes the winner of a decided final to the other side
- **THEN** the two sides' accolades swap, and clearing the winner removes both

#### Scenario: Tournament renamed or deleted
- **WHEN** a tournament with a champion is renamed
- **THEN** its accolades carry the new name
- **WHEN** a superadmin deletes it
- **THEN** its accolades are removed and the emcees' other accolades stay
