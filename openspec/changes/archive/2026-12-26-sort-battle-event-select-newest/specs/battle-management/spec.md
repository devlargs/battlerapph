# Spec Delta

## ADDED Requirements

### Requirement: Event picker order
The event picker in the battle form SHALL list events by event date, newest first, both when creating and when updating a battle. Events with no date SHALL be listed last.

#### Scenario: Picking an event for a battle
- **WHEN** an admin opens the event picker while creating or updating a battle
- **THEN** the event with the latest date is listed first, and events with no date are listed last

#### Scenario: Searching in the picker
- **WHEN** an admin types part of an event name in the picker
- **THEN** the matching events are listed newest first
