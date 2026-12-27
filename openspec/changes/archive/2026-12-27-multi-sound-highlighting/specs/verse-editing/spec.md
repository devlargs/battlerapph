## ADDED Requirements

### Requirement: Multis tagged by highlighting
The verse editor SHALL have a Highlight multis switch, off at first. While it is on, highlighting text in a line SHALL open a form for a multi instead of the highlight reference form, with the highlighted text split into syllables and one vowel sound (A, E, I, O or U) filled in per syllable. The syllables SHALL be placed inside the highlighted text when it contains them.

#### Scenario: Highlight a multi
- **WHEN** Highlight multis is on and an admin highlights "nong panama ng munti dyan"
- **THEN** the form offers "nong-pa-na-ma-ng-mun-ti-dyan" and a sound for each of the eight syllables

#### Scenario: Letters
- **WHEN** an admin highlights "hev sa Q C"
- **THEN** the form offers "hev-sa-Q-C" with sounds that rhyme with I-A-U-I

#### Scenario: Switch is off
- **WHEN** Highlight multis is off and an admin highlights text
- **THEN** the highlight reference form opens

### Requirement: Multi form
The multi form, also used in a line's rhyme window, SHALL let the admin correct the syllables and the sounds, with or without hyphens between the sounds, and SHALL show the coloured syllables before saving. It SHALL NOT save while a syllable is not in the line or the number of sounds differs from the number of syllables. Saving SHALL replace a multi of that line that it overlaps, and SHALL be one edit that can be undone.

#### Scenario: Sounds do not add up
- **WHEN** an admin enters three sounds for four syllables
- **THEN** the form says so and cannot be saved

#### Scenario: Highlight over a shorter multi
- **WHEN** an admin saves "nong-pa-na-ma-ng-mun-ti-dyan" on a line where "ma-ng-mun-ti-dyan" is tagged
- **THEN** the line has only the longer multi

### Requirement: Rhyming multis share colours
A new multi SHALL be compared with the battle's other multis from the last syllable backwards, by sound, where E and I count as the same sound and so do O and U. When at least the last two syllables rhyme, every syllable of the matching ending SHALL start with the colour of the syllable it rhymes with. A multi saved without sounds SHALL be compared by the sounds of its spelling.

#### Scenario: Same rhyme later on
- **WHEN** "nong-pa-na-ma-ng-mun-ti-dyan" is tagged and an admin tags "tong-la-la-ban-ng-gul-pi-han" (O-A-A-A-A-O-I-A) some lines later
- **THEN** all eight syllables take the colours of the first multi, in order

#### Scenario: Shorter multi
- **WHEN** an admin then tags "daw-tong-kee-lan" as A-O-I-A
- **THEN** its syllables take the colours of "ng", "mun", "ti" and "dyan"

#### Scenario: Multi tagged before sounds existed
- **WHEN** "vet-ng-pu-ssy" was tagged by hand in red, blue, green and purple and an admin tags "ben-ta-pu-ri"
- **THEN** BEN starts red, TA blue, PU green and RI purple

### Requirement: Which multi is matched
When a new multi rhymes with several others, those within 16 lines SHALL be preferred; among them the longest match SHALL be used, then the nearest. Only when none of them rhymes SHALL the rest of the battle be compared. The form SHALL name the line it rhymes with and the number of syllables, or say that it is a new rhyme.

#### Scenario: Longest match wins
- **WHEN** an admin tags A-A-A-O-I-A right after a line with A-O-I-A, and the line before that has O-A-A-A-A-O-I-A
- **THEN** the form names the earlier line, on the last 6 syllables

#### Scenario: Nothing rhymes
- **WHEN** no other multi shares its last two sounds
- **THEN** the form says it is a new rhyme

### Requirement: Colours of long multis
When a new multi has more syllables than there are colours, its last seven syllables SHALL all differ, and the ones before them SHALL repeat a colour: that of a syllable with the same sound when there is one, and never the colour of the syllable right after.

#### Scenario: Eight new syllables
- **WHEN** a multi has eight syllables and rhymes with nothing
- **THEN** its last seven syllables have seven different colours and the first repeats one of them

## MODIFIED Requirements

### Requirement: Default syllable colours
Syllables of a new multi that rhyme with no other multi SHALL start with palette colours in the order red, blue, green, purple, cyan, orange, pink, leaving out the colours of its rhyming ending and taking the colours not used by multis within 16 lines first. The admin SHALL be able to change each syllable's colour before saving, and tags that are already saved SHALL keep their colours.

#### Scenario: Four syllables
- **WHEN** an admin splits "fresh-at-jui-cy" on a line that contains it and no multi is near
- **THEN** FRESH starts red, AT blue, JUI green and CY purple

#### Scenario: Another rhyme close by
- **WHEN** the line before has a multi in red, blue, green and purple and an admin tags three syllables that do not rhyme with it
- **THEN** they start cyan, orange and pink

#### Scenario: More syllables than colours
- **WHEN** a phrase is split into eight syllables
- **THEN** all seven colours are used and one of them twice

#### Scenario: Colour changed by hand
- **WHEN** an admin picks another colour for one syllable
- **THEN** only that syllable changes colour

### Requirement: Rhyme tag rules
Each rhyme tag SHALL have a unique id, an existing line and at least one syllable, each with a word, a colour (red, blue, green, purple, cyan, orange or pink) and a position inside the line whose text matches the word ignoring case. A syllable MAY have a sound, which SHALL be A, E, I, O or U.

#### Scenario: Syllable out of place
- **WHEN** a syllable's position does not cover its word in the line
- **THEN** saving fails with an error

#### Scenario: Tag without sounds
- **WHEN** a battle whose rhyme tags have no sounds is saved
- **THEN** the tags are saved as they were
