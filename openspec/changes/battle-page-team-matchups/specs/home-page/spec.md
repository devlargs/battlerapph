## ADDED Requirements

### Requirement: Battle card matchup
A battle card's matchup SHALL read "A vs B" when the battle has exactly two emcees. Otherwise it SHALL list every emcee separated by " · ", never two of them against each other.

#### Scenario: Team battle card
- **WHEN** the battle "Loonie/Abra vs Tipsy D/Third D" appears on the home page
- **THEN** its matchup lists Abra, Loonie, Third D and Tipsy D separated by " · "
