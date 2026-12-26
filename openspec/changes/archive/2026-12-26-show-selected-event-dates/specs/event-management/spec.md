# Spec Delta

## ADDED Requirements

### Requirement: Event form calendar month
The calendar in the event form SHALL open on the month of the event's saved date with that day marked as selected, each time the form is opened. For a new event or an event without a date it SHALL open on the current month with no day selected.

#### Scenario: Updating an event with a date
- **WHEN** an admin opens the update form of an event dated Apr 02, 2011
- **THEN** the calendar shows April 2011 with day 2 selected

#### Scenario: Opening another event
- **WHEN** an admin closes that form and opens an event from another month
- **THEN** the calendar shows the other event's month with its day selected

#### Scenario: Creating an event
- **WHEN** an admin opens the create form
- **THEN** the calendar shows the current month with no day selected
