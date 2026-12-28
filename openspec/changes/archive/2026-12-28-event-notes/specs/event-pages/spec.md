# Spec Delta

## ADDED Requirements

### Requirement: Event note
An event page SHALL show the event's note, labelled "Note", with its date, venue and number of battles, in the page as first served. The note SHALL be shown as plain text with its line breaks kept. An event without a note SHALL show neither the label nor an empty space for it.

#### Scenario: Event with a note
- **WHEN** a visitor opens an event whose note is "Exact date unknown. Held sometime in March 2011."
- **THEN** that text is shown under the event's date, venue and number of battles, labelled "Note"

#### Scenario: Event without a note
- **WHEN** a visitor opens an event that has no note
- **THEN** no "Note" label is shown

#### Scenario: Markup in a note
- **WHEN** a note contains "<b>March</b>"
- **THEN** the page shows those characters as typed
