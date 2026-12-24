## ADDED Requirements

### Requirement: Completion follows the final
A tournament SHALL become complete when its final gets a winner and SHALL stop being complete when that winner is removed. While the final has a winner, saving the tournament SHALL keep it complete whatever the Complete switch says. The switch SHALL still mark a tournament without a champion as complete.

#### Scenario: Final decided
- **WHEN** an admin sets the winner of the final of an ongoing tournament
- **THEN** the tournament is complete in the admin console and on the website

#### Scenario: Winner removed
- **WHEN** an admin clears the final's winner
- **THEN** the tournament is ongoing again

#### Scenario: Switch turned off
- **WHEN** an admin turns Complete off on a tournament whose final has a winner and saves
- **THEN** the tournament stays complete
