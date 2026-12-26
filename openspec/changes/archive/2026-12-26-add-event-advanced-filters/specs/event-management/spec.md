## ADDED Requirements

### Requirement: No main event filter
The Events page SHALL offer a "No main events yet" toggle in an Advanced filters panel that lists only events with no main event, including events with no battles. It SHALL combine with the search, the Complete filter and sorting, and Clear filters SHALL turn it off. Setting a main event while the toggle is on SHALL fetch the list again.

#### Scenario: Events without a main event
- **WHEN** event A has a main event, event B has battles but no main event and event C has no battles, and an admin turns on "No main events yet"
- **THEN** only events B and C are listed

#### Scenario: Setting the main event while filtered
- **WHEN** an admin with "No main events yet" on sets a main event for a listed event from its View battles dialog
- **THEN** the event leaves the list and the dialog stays open

#### Scenario: Nothing left
- **WHEN** "No main events yet" is on and no event matches
- **THEN** the list says no events match the filters
