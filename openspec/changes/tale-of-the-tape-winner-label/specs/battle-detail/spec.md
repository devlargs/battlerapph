# battle-detail Delta

## ADDED Requirements

### Requirement: Result on the emcee cards
When a battle has a recorded winner, each emcee card SHALL state its side's result in words at the top of the card: "Winner" with a trophy for the winning side and "Lost" for the others. The result SHALL NOT be told by colour alone, and the winner's banner SHALL be the more prominent. When no winner is recorded, or the recorded winners do not single out a side, no card SHALL show a result. While Hide results is on and the visitor has not revealed the results, every card SHALL read "Result hidden" instead, and the result SHALL NOT be visible while the page loads.

#### Scenario: Decided one-on-one
- **WHEN** a visitor opens a one-on-one battle that Poison13 won against Keelan
- **THEN** Poison13's card reads "Winner" and Keelan's card reads "Lost"

#### Scenario: Decided team battle
- **WHEN** a visitor opens a 2 vs 2 with a recorded result
- **THEN** the winning side's card reads "Winner" once for both emcees and the other side's card reads "Lost"

#### Scenario: No winner recorded
- **WHEN** a visitor opens a battle with no recorded winner
- **THEN** no emcee card shows "Winner", "Lost" or "Result hidden"

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on opens a decided battle
- **THEN** both cards read "Result hidden" until they reveal the results, then "Winner" and "Lost"

## MODIFIED Requirements

### Requirement: Emcee cards
The page SHALL show each emcee with picture, name linking to their profile and short description, with the record that fits the battle's format. When the emcees form two sides (a one-on-one battle, or a team battle whose result is recorded) they SHALL be shown as "Tale of the tape", one side against the other; otherwise they SHALL be shown together under "Emcees" with no "vs".

#### Scenario: Visiting an emcee
- **WHEN** a visitor clicks an emcee's name
- **THEN** that emcee's profile opens

#### Scenario: Team battle with no result
- **WHEN** a visitor opens a 2 vs 2 battle with four emcees and no recorded winner
- **THEN** the page shows all four emcee cards under "Emcees", no "Tale of the tape" pairing and no record
