# event-management Specification

## Purpose
Defines how admins list, create and edit events, and the rules that apply to an event once it is created.

## Requirements

### Requirement: Event list
The Events page SHALL search by name, filter by completeness, sort by name or date, and show league, location ("N/A" if none), date and picture.

#### Scenario: Sorting by date
- **WHEN** an admin sorts by date
- **THEN** events are ordered by their date

### Requirement: Event form
The event form SHALL require a name, league, location and date, and offer a picture link and a Complete switch.

#### Scenario: No date
- **WHEN** an admin saves an event without a date
- **THEN** the form shows "At least one date is required"

### Requirement: League fixed after creation
Creating an event SHALL first warn that its league cannot be changed later and ask to proceed; editing an event SHALL NOT offer the league.

#### Scenario: Creating an event
- **WHEN** an admin saves a new event
- **THEN** they are asked to confirm before it is created
