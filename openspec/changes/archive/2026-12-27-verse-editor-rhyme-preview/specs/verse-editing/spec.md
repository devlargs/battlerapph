## ADDED Requirements

### Requirement: Rhymes shown on the line
The verse editor's list SHALL mark every tagged syllable on the line's own text in that syllable's rhyme colour, without opening the rhyme window. The marks SHALL include rhymes that are not saved yet, and SHALL NOT stop the text from being edited or selected. Where syllables overlap, only the one that starts first SHALL be marked, as on the website.

#### Scenario: Tagged line
- **WHEN** the line "Most wins kalaban mo, ulol hindi to pakuntian" has the rhyme pa-kun-ti-an in blue, green, purple and cyan
- **THEN** "pa", "kun", "ti" and "an" in "pakuntian" are marked in those colours in the list and the rest of the line is not marked

#### Scenario: Rhyme added or deleted
- **WHEN** an admin saves or deletes a rhyme tag in the rhyme window
- **THEN** the marks on that line change right away, before the verses are saved

#### Scenario: Text no longer matches
- **WHEN** an admin edits a line so that a syllable's position no longer covers its word
- **THEN** that syllable is not marked

#### Scenario: Wrapped line
- **WHEN** a line is too long for one row and wraps
- **THEN** each mark stays on its own syllable
