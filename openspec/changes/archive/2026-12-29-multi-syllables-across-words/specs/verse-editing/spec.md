## ADDED Requirements

### Requirement: Syllables across words
When the line does not contain all the typed syllables in order unbroken, a syllable SHALL also match across the space or punctuation between words, and SHALL then cover the text from its first letter to its last. When the line does not contain them that way either, no syllables SHALL be offered.

#### Scenario: Words run together
- **WHEN** an admin highlights "iyong stilo" and splits it as "i-yongs-ti-lo"
- **THEN** the syllables are "i", "yong s", "ti" and "lo", with the sounds I-O-I-O, and the multi can be saved

#### Scenario: Unbroken syllable comes first
- **WHEN** an admin splits "tong-stilo" on "tong s tilo, tong stilo"
- **THEN** the syllables are in the second "tong stilo"

#### Scenario: Letters not in the line
- **WHEN** an admin splits "i-yongs-ti-la" on "iyong stilo"
- **THEN** the form says that the line does not have these syllables and cannot be saved

## MODIFIED Requirements

### Requirement: Rhyme syllables stay close together
When a rhyme phrase is split into syllables in the editor, the syllables SHALL be placed in the line in the order typed, ignoring case, at the place where the stretch from the first syllable to the last is shortest. When several places are equally short, the first one in the line SHALL be used.

#### Scenario: First syllable also appears earlier in the line
- **WHEN** an admin splits "ng-mun-ti-dyan" on "Pag sinabing Bataan, anong panama ng munti dyan?"
- **THEN** NG is the word "ng" right before "munti", not the end of "sinabing"

#### Scenario: Same word twice
- **WHEN** an admin splits "daw-tong-kee-lan" on "Anim daw yung winning streak at undefeated daw tong Keelan"
- **THEN** DAW is the second "daw", right before "tong"

#### Scenario: Equally close places
- **WHEN** an admin splits "mun-ti" on "munti at munti"
- **THEN** the first "munti" is used
