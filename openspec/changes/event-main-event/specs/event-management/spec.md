## MODIFIED Requirements

### Requirement: Event list
The Events page SHALL search by name, filter by completeness, sort by name or date, and show league, location ("N/A" if none), date, main event ("N/A" if none) and picture.

#### Scenario: Sorting by date
- **WHEN** an admin sorts by date
- **THEN** events are ordered by their date

#### Scenario: Main event shown
- **WHEN** an event has a main event
- **THEN** its row shows that battle's name in the Main Event column

#### Scenario: No main event
- **WHEN** an event has no main event
- **THEN** its Main Event column shows "N/A"

## ADDED Requirements

### Requirement: Event battles dialog
Each event on the Events page SHALL have a View battles button that opens a dialog listing every battle of that event with its format, the main event first and the rest by name. The dialog SHALL let an admin set a battle as the main event and remove the current one, and SHALL stay open after a change. A later part of a battle SHALL be marked as a part and SHALL NOT offer to become the main event.

#### Scenario: Viewing the battles
- **WHEN** an admin clicks View battles on an event
- **THEN** a dialog lists the battles of that event only

#### Scenario: Setting the main event
- **WHEN** an admin clicks "Set as main event" on a battle
- **THEN** that battle is marked as the main event and the Events table shows it

#### Scenario: Removing the main event
- **WHEN** an admin removes the main event
- **THEN** the event has no main event

#### Scenario: Event without battles
- **WHEN** an admin opens the dialog for an event with no battles
- **THEN** it says the event has no battles yet

### Requirement: One main event per event
An event SHALL have at most one main event, which is one of its own battles and not a later part. Setting another battle as the main event SHALL replace the current one.

#### Scenario: Replacing the main event
- **WHEN** a second battle of an event is set as the main event
- **THEN** it is the main event and the first battle no longer is

#### Scenario: Main event becomes a part
- **WHEN** a main event battle is linked as a later part of another battle
- **THEN** it is no longer the main event

#### Scenario: Main event deleted
- **WHEN** the main event battle is deleted
- **THEN** the event has no main event
