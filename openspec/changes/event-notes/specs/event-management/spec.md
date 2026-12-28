# Spec Delta

## MODIFIED Requirements

### Requirement: Event form
The event form SHALL require a name, league, location and date, and offer a picture link, a note and a Complete switch. The note SHALL be optional plain text of at most 500 characters that keeps its line breaks. Spaces around it SHALL be removed, and a blank note SHALL be saved as no note.

#### Scenario: No date
- **WHEN** an admin saves an event without a date
- **THEN** the form shows "At least one date is required"

#### Scenario: Adding a note
- **WHEN** an admin updates an event with the note "Exact date unknown. Held sometime in March 2011."
- **THEN** the note is saved and is in the form the next time that event is opened

#### Scenario: Removing a note
- **WHEN** an admin clears the note of an event and saves
- **THEN** the event has no note

#### Scenario: Note too long
- **WHEN** an admin types a note of more than 500 characters and saves
- **THEN** the form says the note can have at most 500 characters and nothing is saved
