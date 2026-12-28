# event-management Specification

## Purpose
Defines how admins list, create and edit events, and the rules that apply to an event once it is created.

## Requirements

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

### Requirement: Changing an event's league
The form that updates an event SHALL offer its league, filled in with the current one, and SHALL say that the event's battles move to the new league too. Saving another league SHALL move the event, and with it its battles, to that league everywhere the league is shown or counted. Creating or updating an event SHALL NOT ask for a confirmation.

#### Scenario: Changing the league
- **WHEN** an admin opens the update form of a FlipTop event, picks Motus and saves
- **THEN** the event is listed under Motus and its battles show Motus as their league

#### Scenario: Leaving the league alone
- **WHEN** an admin updates only the name of an event
- **THEN** its league stays the same

#### Scenario: League cleared
- **WHEN** an admin clears the league in the update form and saves
- **THEN** the form shows "League is required" and nothing is saved

#### Scenario: Creating an event
- **WHEN** an admin saves a new event with every required field filled in
- **THEN** it is created without a confirmation dialog
