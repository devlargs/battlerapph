# multi-sounds Specification

## Purpose

Defines the knowledge base of how words and phrases are split and said in a multi, so that a wrong guess has to be corrected only once.

## Requirements

### Requirement: Multi sound entries
An entry SHALL have a word or phrase, its syllables, one sound (A, E, I, O or U) per syllable, and optionally a note. The syllables, joined, SHALL have the same letters as the phrase, ignoring case, spaces and punctuation. A phrase SHALL have only one entry, ignoring case, punctuation and extra spaces.

#### Scenario: Valid entry
- **WHEN** an admin saves "imagery" as i-mage-ry with the sounds I-I-I
- **THEN** the entry is stored

#### Scenario: Sounds do not add up
- **WHEN** an admin enters two sounds for three syllables
- **THEN** the form says so and does not save

#### Scenario: Syllables of another word
- **WHEN** an admin enters the syllables "i-mij-ry" for "imagery"
- **THEN** the form says that the syllables do not spell the phrase and does not save

#### Scenario: Phrase already listed
- **WHEN** an admin adds "Blades of chaos" while "blades of chaos" has an entry
- **THEN** nothing is added and a message says the phrase already has an entry

### Requirement: Entries come before spelling
Whenever the editor offers syllables and sounds for a text, it SHALL take them from the entries found in it and use the spelling only for the rest. An entry SHALL match whole words, ignoring case and the punctuation between them. Where entries overlap, the one with the most words SHALL be used.

#### Scenario: Imagery
- **WHEN** the entry "imagery" is i-mage-ry, I-I-I and an admin highlights "yung imagery" as a multi
- **THEN** the form offers "yung-i-mage-ry" with the sounds U-I-I-I

#### Scenario: Blades of Chaos
- **WHEN** the entry "blades of chaos" is blades-of-cha-os, E-O-E-O and an admin highlights "Blades of Chaos" as a multi
- **THEN** the form offers "Blades-of-Cha-os" with the sounds E-O-E-O

#### Scenario: Part of a longer word
- **WHEN** the only entry is "cut" with the sound A and the text is "cute"
- **THEN** the entry is not used

#### Scenario: Entries cannot be loaded
- **WHEN** the entries fail to load
- **THEN** syllables and sounds are offered from the spelling and the editor says that the multi sounds are not used

### Requirement: Saved multis do not follow entries
Adding, changing or deleting an entry SHALL NOT change multis that are already saved.

#### Scenario: Entry changed later
- **WHEN** an admin changes the sounds of an entry whose word is in a saved multi
- **THEN** the saved multi keeps its syllables, sounds and colours

### Requirement: Multi Sounds page
The console SHALL have a Multi Sounds page, linked in the sidebar, that lists the entries with their syllables, sounds and note, searches and sorts them by phrase, and lets admins add, edit and delete them. Deleting SHALL ask for confirmation.

#### Scenario: Finding an entry
- **WHEN** an admin searches the page for "chaos"
- **THEN** "chaos" and "blades of chaos" are listed

#### Scenario: Deleting an entry
- **WHEN** an admin deletes an entry and confirms
- **THEN** it is gone and its words are guessed from their spelling again

### Requirement: First entries
The knowledge base SHALL start with imagery (i-mage-ry, I-I-I), blades (E), chaos (cha-os, E-O), blades of chaos (blades-of-cha-os, E-O-E-O), cut (A) and punch (A).

#### Scenario: Fresh database
- **WHEN** the database is set up from its migrations
- **THEN** the six entries exist
