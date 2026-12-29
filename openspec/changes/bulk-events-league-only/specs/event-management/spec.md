# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Shared league and location`
- TO: `### Requirement: Shared league`

## MODIFIED Requirements

### Requirement: Shared league
The "Add multiple" window for events SHALL let a superadmin pick a league once. Every event in the list SHALL use it, also when it is changed later, except where the superadmin picked another league on the event itself. The window SHALL NOT offer a location for the whole list: each event SHALL start without a location and take its own.

#### Scenario: One event at another venue
- **WHEN** a superadmin picks a league for the list and a different location on each of two events
- **THEN** both are created under that league, each with its own location

#### Scenario: One event of another league
- **WHEN** a superadmin picks a league for the list and another league on the second of three events
- **THEN** only the second is created under the other league

#### Scenario: Location picked on one event only
- **WHEN** a superadmin picks a location on the first of two events and saves
- **THEN** nothing is saved and the second event says its location is required

### Requirement: Unsaved events are kept
The "Add multiple" window for events SHALL keep the league and the events being prepared, with their locations, when it is closed or another page is opened, until they are saved, removed or the console is reloaded. It SHALL NOT close or accept another save while events are being created. Each created event SHALL be marked "Created" before it leaves the list.

#### Scenario: Closing the window
- **WHEN** a superadmin closes the window with events in it and opens it again
- **THEN** the league and the events with their locations are still there
