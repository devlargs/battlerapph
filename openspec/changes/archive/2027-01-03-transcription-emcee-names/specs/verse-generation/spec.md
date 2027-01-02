# Spec Delta

## ADDED Requirements

### Requirement: Misheard emcee names are corrected
In generated lines, a word or a few words in a row that sound like the name of one of the battle's emcees but are spelled differently SHALL be replaced by that name. Text that already has the name's letters SHALL stay as it is, and names of emcees who are not in the battle SHALL NOT be used. Lines that existed before SHALL NOT be changed.

#### Scenario: Name heard as two words
- **WHEN** a generated line of a battle with Onaks reads "O Nax, kampiyon ba to?"
- **THEN** the line text is "Onaks, kampiyon ba to?"

#### Scenario: Ordinary word
- **WHEN** a generated line has an ordinary word that differs from an emcee's name only in its capital letter
- **THEN** the word stays as it is

#### Scenario: Emcee of another battle
- **WHEN** a line has words that sound like an emcee who is not in this battle
- **THEN** the words stay as they are
