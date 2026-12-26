# Spec Delta

## MODIFIED Requirements

### Requirement: Battle form
The battle form SHALL take a name, format (default 1 on 1), event, emcees, winners chosen from those emcees, YouTube links and promo, and Complete only when updating. A new battle SHALL start as not complete. Format SHALL be set when creating and when updating. Event SHALL be required, and SHALL be set when creating and when updating. The event picker SHALL list events by event date, newest first, with events that have no date last. Promo SHALL be set when creating and when updating, except on a part, which follows its main battle. Winners SHALL be hidden and cleared when promo is on.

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
- **THEN** the form shows the event picker with the battle's current event, and the format picker with the battle's current format

#### Scenario: Fixing a battle's format
- **WHEN** an admin updates a 1v1 battle that was really a three-way battle, picks 1v1v1, adds the third emcee and keeps one winner
- **THEN** the battle is saved as 1v1v1 with its three emcees and that winner, keeping its name, event, videos and verses

#### Scenario: Moving a part away from its main battle
- **WHEN** an admin moves a battle that is part 2 of another battle to a different event
- **THEN** the save fails with `battle_part_event` and the battle stays in its event

#### Scenario: Creating a battle
- **WHEN** an admin opens the Create Battle form
- **THEN** it shows no Complete switch, and the created battle is not complete

#### Scenario: Marking an existing battle complete
- **WHEN** an admin updates a battle, switches Complete on and saves
- **THEN** the battle is listed as complete

#### Scenario: Event picker order
- **WHEN** an admin opens the event picker while creating or updating a battle
- **THEN** the event with the latest date is listed first, and events with no date are listed last
