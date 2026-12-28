# battle-watch-mode

## MODIFIED Requirements

### Requirement: Single-emcee filter
Choosing one emcee SHALL hide the other emcees' lines and skip playback past them. Emcees whose lines are credited to their side together SHALL be offered as that side, not one by one.

#### Scenario: Following one emcee
- **WHEN** a visitor picks one emcee and playback reaches another emcee's verse
- **THEN** playback skips ahead to the chosen emcee's next line

#### Scenario: Following one side
- **WHEN** a visitor opens the filter on a 2 vs 2 battle whose verses are credited to "Loonie/Abra" and "Shehyee/Smugglaz"
- **THEN** the choices are All, "Loonie/Abra" and "Shehyee/Smugglaz"
