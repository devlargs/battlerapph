## MODIFIED Requirements

### Requirement: Battle history
The profile SHALL list all the emcee's battles, including promo battles, filterable by league ("All leagues" default) and sortable by "Most recent" event date (default) or "Most viewed", showing how many of the total are listed. Each listed battle SHALL show the emcee's outcome: a win marker (success colour with the label "W") when the emcee is among the battle's recorded winners, a loss marker (destructive colour with the label "L") when the battle has recorded winners and the emcee is not one of them, and no marker when the battle has no winner recorded.

#### Scenario: League filter
- **WHEN** a visitor picks one league in the battle history
- **THEN** only battles from that league are listed with an "x of y" count

#### Scenario: Won battle
- **WHEN** the emcee is a recorded winner of a listed battle
- **THEN** that row shows the win marker in the success colour with the label "W"

#### Scenario: Lost battle
- **WHEN** a listed battle has a recorded winner who is not the emcee
- **THEN** that row shows the loss marker in the destructive colour with the label "L"

#### Scenario: No winner yet
- **WHEN** a listed battle has no recorded winner
- **THEN** that row shows no outcome marker
