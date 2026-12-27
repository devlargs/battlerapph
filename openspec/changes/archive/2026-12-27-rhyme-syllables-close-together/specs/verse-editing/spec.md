# Spec Delta

## ADDED Requirements

### Requirement: Rhyme syllables stay close together
When a rhyme phrase is split into syllables in the editor, the syllables SHALL be placed in the line in the order typed, ignoring case, at the place where the stretch from the first syllable to the last is shortest. When several places are equally short, the first one in the line SHALL be used. When the line does not contain all the syllables in that order, no syllables SHALL be offered.

#### Scenario: First syllable also appears earlier in the line
- **WHEN** an admin splits "ng-mun-ti-dyan" on "Pag sinabing Bataan, anong panama ng munti dyan?"
- **THEN** NG is the word "ng" right before "munti", not the end of "sinabing"

#### Scenario: Same word twice
- **WHEN** an admin splits "daw-tong-kee-lan" on "Anim daw yung winning streak at undefeated daw tong Keelan"
- **THEN** DAW is the second "daw", right before "tong"

#### Scenario: Equally close places
- **WHEN** an admin splits "mun-ti" on "munti at munti"
- **THEN** the first "munti" is used
