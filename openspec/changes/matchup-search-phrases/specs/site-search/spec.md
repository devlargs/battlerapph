## ADDED Requirements

### Requirement: Describing words do not hide results
Words that only describe what is wanted ("lyrics", "verses", "transcript", "FlipTop", "rap battle") SHALL NOT keep the search box from finding the emcees, battles and events named beside them. A query made only of such words SHALL be searched as typed. Verse lines SHALL still be matched on every word typed.

#### Scenario: Emcee with a describing word
- **WHEN** a visitor types "loonie lyrics"
- **THEN** Loonie is listed under Emcees and Loonie's battles under Battles

#### Scenario: Only a describing word
- **WHEN** a visitor types "fliptop"
- **THEN** results whose names contain "FlipTop" are listed
