# Spec Delta

## ADDED Requirements

### Requirement: Estimated date switch
The event form SHALL offer a "Date is an estimate" switch, both when creating and when updating an event. Turning it on SHALL add "Event date is an estimate; no publicly available source fully confirms it." to the note, on its own line after any text already there. Turning it off SHALL remove that sentence and keep the rest of the note. The switch SHALL be on exactly when the note contains the sentence.

#### Scenario: Empty note
- **WHEN** an admin turns on "Date is an estimate" with an empty note and saves
- **THEN** the event's note is "Event date is an estimate; no publicly available source fully confirms it."

#### Scenario: Note with other text
- **WHEN** the note says "Held in Quezon City." and an admin turns the switch on, then off
- **THEN** the sentence is added on a new line below that text, then removed, leaving "Held in Quezon City."

#### Scenario: Event that already has the sentence
- **WHEN** an admin opens the update form of an event whose note contains the sentence
- **THEN** the switch is on

#### Scenario: Sentence deleted by hand
- **WHEN** the switch is on and an admin clears the note
- **THEN** the switch turns off
