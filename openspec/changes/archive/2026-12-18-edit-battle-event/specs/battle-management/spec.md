## MODIFIED Requirements

### Requirement: Battle form
The battle form SHALL take a name, format (default 1 on 1), event, emcees, winners chosen from those emcees, YouTube links, promo and Complete. Format SHALL be set only when creating. Event SHALL be required, and SHALL be set when creating and when updating. Promo SHALL be set when creating and when updating, except on a part, which follows its main battle. Winners SHALL be hidden and cleared when promo is on.

#### Scenario: Turning on promo
- **WHEN** an admin switches promo on with winners chosen
- **THEN** the winners are cleared

#### Scenario: Making an existing battle promo
- **WHEN** an admin updates a Royal Rumble that has a winner and switches promo on
- **THEN** the battle is saved as promo with no winners, and its emcees' records no longer count it

#### Scenario: Making a promo battle a real battle
- **WHEN** an admin updates a promo 1v1 battle, switches promo off and picks one winner
- **THEN** the battle is saved as non-promo with that winner, and it counts toward both emcees' records

#### Scenario: Turning promo off without winners
- **WHEN** an admin switches promo off on a 1v1 battle that is not a part and saves with no winner
- **THEN** the save fails with `battle_winner_count`

#### Scenario: Part
- **WHEN** an admin updates a battle that is a part of another battle
- **THEN** the form shows no Promo switch

#### Scenario: Moving a battle to another event
- **WHEN** an admin updates a battle saved under the wrong event, picks the right event and saves
- **THEN** the battle is saved under the new event, keeping its emcees, winners, videos, verses and judging, and it shows that event's date

#### Scenario: Format on update
- **WHEN** an admin updates a battle
- **THEN** the form shows the event picker with the battle's current event, and no format picker

#### Scenario: Moving a part away from its main battle
- **WHEN** an admin moves a battle that is part 2 of another battle to a different event
- **THEN** the save fails with `battle_part_event` and the battle stays in its event
