## MODIFIED Requirements

### Requirement: One-on-one record on the battle page
In a one-on-one battle each emcee card SHALL show the emcee's record counted from FlipTop one-on-one battles only. In a 1v1v1 (three-way) battle and in a Royal Rumble each card SHALL show the same record, labelled "1v1 record". A 1v1v1 battle SHALL NOT add to that record.

#### Scenario: Emcee with team battles
- **WHEN** an emcee has won 3 and lost 1 FlipTop one-on-one battles and also lost a 2 vs 2 battle
- **THEN** their card on a one-on-one battle page shows "Record 3–1"

#### Scenario: Other league
- **WHEN** an emcee has won 3 and lost 1 FlipTop one-on-one battles and also won a one-on-one battle in another league
- **THEN** their card on a one-on-one battle page shows "Record 3–1"

#### Scenario: Royal Rumble
- **WHEN** a visitor opens a Royal Rumble
- **THEN** every emcee's card shows their FlipTop one-on-one record labelled "1v1 record"

#### Scenario: Three-way battle
- **WHEN** a visitor opens a 1v1v1 battle
- **THEN** all three emcees' cards show their FlipTop one-on-one record labelled "1v1 record", and winning the three-way battle does not change it
