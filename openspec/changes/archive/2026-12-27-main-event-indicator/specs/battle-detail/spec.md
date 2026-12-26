# Spec Delta

## ADDED Requirements

### Requirement: Main event on the battle page
The header of a battle that is its event's main event SHALL show the label "Main event" beside the event's name, in the page as first served. A later part of a battle SHALL show it when part 1 is the main event. Any other battle SHALL NOT show it.

#### Scenario: Main event battle
- **WHEN** a visitor opens the battle set as its event's main event
- **THEN** the header shows "Main event" beside the event's name

#### Scenario: Another battle of the event
- **WHEN** a visitor opens a battle that is not its event's main event
- **THEN** the header shows no "Main event" label

#### Scenario: Later part of the main event
- **WHEN** a visitor opens part 2 of a battle whose part 1 is the main event
- **THEN** the header shows "Main event"
