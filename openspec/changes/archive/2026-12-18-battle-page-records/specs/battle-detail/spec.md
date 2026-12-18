## MODIFIED Requirements

### Requirement: Emcee cards
The page SHALL show each emcee with picture, name linking to their profile and short description, with the record that fits the battle's format. When the emcees form two sides (a one-on-one battle, or a team battle whose result is recorded) they SHALL be shown as "Head to head", one side against the other; otherwise they SHALL be shown together under "Emcees" with no "vs".

#### Scenario: Visiting an emcee
- **WHEN** a visitor clicks an emcee's name
- **THEN** that emcee's profile opens

#### Scenario: Team battle with no result
- **WHEN** a visitor opens a 2 vs 2 battle with four emcees and no recorded winner
- **THEN** the page shows all four emcee cards under "Emcees", no "Head to head" pairing and no record

## ADDED Requirements

### Requirement: One-on-one record on the battle page
In a one-on-one battle each emcee card SHALL show the emcee's record counted from one-on-one battles only. In a Royal Rumble each card SHALL show the same one-on-one record, labelled "1v1 record".

#### Scenario: Emcee with team battles
- **WHEN** an emcee has won 3 and lost 1 one-on-one battles and also lost a 2 vs 2 battle
- **THEN** their card on a one-on-one battle page shows "Record 3–1"

#### Scenario: Royal Rumble
- **WHEN** a visitor opens a Royal Rumble
- **THEN** every emcee's card shows their one-on-one record labelled "1v1 record"

### Requirement: Team record on the battle page
In a 2 vs 2, 3 vs 3 or 5 vs 5 battle with a recorded result, the winners SHALL form one side and the rest the other, and each side SHALL show one team record: wins and losses from counted battles of the same format in which exactly those emcees were on the same side. Sides SHALL be ordered by the battle's emcee order, not by who won.

#### Scenario: Pair that teamed up before
- **WHEN** Emcee A and Emcee B won one earlier 2 vs 2 together and lost this one together
- **THEN** their side shows "Team record 1–1"

#### Scenario: Partners on opposite sides elsewhere
- **WHEN** Emcee A and Emcee B were opponents in another 2 vs 2
- **THEN** that battle does not count toward their team record

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on opens a 2 vs 2 with a recorded result
- **THEN** the winning side is not always shown first
