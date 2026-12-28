# battle-detail

## ADDED Requirements

### Requirement: Transcript speaker names
A speaker naming two or more of the battle's emcees together SHALL be shown as that side, whatever the order of the members, and SHALL be a heading like an emcee. Emcee names SHALL match regardless of capitals, spaces and punctuation. A named speaker SHALL never be shown as a different emcee. Once any emcee or side is identified, a remaining placeholder speaker SHALL be taken as an emcee only when the battle has two voices.

#### Scenario: Sides in a team battle
- **WHEN** the verses of "Loonie/Abra vs Shehyee/Smugglaz" have the speakers "Loonie/Abra" and "Shehyee/Smugglaz"
- **THEN** they are headed "Loonie/Abra" and "Shehyee/Smugglaz", and none is headed with one emcee's name

#### Scenario: Team battle with one side identified
- **WHEN** a 2 vs 2 transcript has verses by "Loonie/Abra" and by "SPEAKER 03"
- **THEN** the "SPEAKER 03" verses are labelled "Host / others", not with an emcee's name

#### Scenario: Name spelled without its space
- **WHEN** the emcee is "John Delo" and the speaker is "Johndelo"
- **THEN** the verse is headed "John Delo"
