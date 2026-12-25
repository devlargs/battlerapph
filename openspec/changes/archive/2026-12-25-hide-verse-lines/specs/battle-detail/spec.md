## ADDED Requirements

### Requirement: Hidden lines are not public
The public data of a battle SHALL leave out lines an admin has hidden, together with their rhyme tags and references. A verse group SHALL cover only its shown lines and SHALL be left out when all of them are hidden. A reference to a hidden line SHALL NOT quote its text or give its time. A battle whose lines are all hidden SHALL be treated as having no transcript. Visitors SHALL NOT be able to annotate a hidden line.

#### Scenario: Hidden line on the battle page
- **WHEN** a battle has ten lines and one is hidden
- **THEN** the transcript, watch mode and the transcript facts show nine lines

#### Scenario: Verse group starting with a hidden line
- **WHEN** the first line of a three-line verse group is hidden
- **THEN** the group is shown over the other two lines

#### Scenario: Referenced from another battle
- **WHEN** a line of another battle references a hidden line
- **THEN** the reference links to the battle without the hidden line's text or time

#### Scenario: Everything hidden
- **WHEN** every line of a battle is hidden
- **THEN** the battle page says "No transcript yet" and the battle is not listed among recent battles for its lyrics
