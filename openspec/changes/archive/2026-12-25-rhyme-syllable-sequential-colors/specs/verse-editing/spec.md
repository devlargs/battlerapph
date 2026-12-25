## ADDED Requirements

### Requirement: Default syllable colours
When a rhyme phrase is split into syllables in the editor, each syllable SHALL start with the palette colour at its own position, in the order the colours are shown (red, blue, green, purple, cyan, orange, pink), starting again from the first colour after the last. The admin SHALL be able to change each syllable's colour before saving, and tags that are already saved SHALL keep their colours.

#### Scenario: Four syllables
- **WHEN** an admin splits "fresh-at-jui-cy" on a line that contains it
- **THEN** FRESH starts red, AT blue, JUI green and CY purple

#### Scenario: More syllables than colours
- **WHEN** a phrase is split into eight syllables
- **THEN** the seventh starts pink and the eighth starts red

#### Scenario: Colour changed by hand
- **WHEN** an admin picks another colour for one syllable
- **THEN** only that syllable changes colour
