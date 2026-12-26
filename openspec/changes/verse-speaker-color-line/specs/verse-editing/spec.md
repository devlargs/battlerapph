# Verse editing

## ADDED Requirements

### Requirement: Speaker colour line
The verse editor SHALL show a coloured line at the left edge of every line that has a speaker, in both tabs. It SHALL run unbroken through consecutive lines by one speaker and SHALL break where the speaker changes. A collapsed row SHALL have it too. The arrow that collapses a speaker's lines SHALL stay.

#### Scenario: Speaker changes
- **WHEN** lines 234 to 238 are by Poison13 and lines 239 to 247 are by Keelan
- **THEN** one line in Poison13's colour runs along 234 to 238, and after a break one in Keelan's colour runs along 239 to 247, with the arrow still on line 239

#### Scenario: Speaker column hidden
- **WHEN** an admin hides the speaker column
- **THEN** the coloured line is still shown

#### Scenario: Line without a speaker
- **WHEN** a line has no speaker
- **THEN** it has no coloured line

### Requirement: One colour per speaker
All lines of one speaker SHALL have the same colour in both tabs. The first six speakers SHALL have different colours, the battle's emcees first; after that colours MAY repeat. Selecting, hovering and searching SHALL NOT change the colour.

#### Scenario: Speaker returns
- **WHEN** Poison13 speaks again later in the battle
- **THEN** those lines have the same colour as the earlier ones

#### Scenario: Speaker edited
- **WHEN** an admin changes the speaker of a line
- **THEN** its colour changes to the new speaker's
