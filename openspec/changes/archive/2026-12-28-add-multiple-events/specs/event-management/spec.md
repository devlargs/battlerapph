## ADDED Requirements

### Requirement: Adding multiple events
The Events page SHALL offer only superadmins an "Add multiple" button that opens a window for creating several events at once. Each event SHALL take a name, league, location and date, all required, and an optional picture link and "Date is an estimate" switch, which saves the same note as in the event form. Events SHALL be created as not complete. An event SHALL also be addable without pasting.

#### Scenario: Superadmin adds several events
- **WHEN** a superadmin adds three events with a name, league, location and date and saves
- **THEN** three events exist with those details, none complete, and the window closes

#### Scenario: Admin
- **WHEN** an admin who is not a superadmin opens the Events page
- **THEN** there is no "Add multiple" button, and Add still works

#### Scenario: Something missing
- **WHEN** a superadmin saves while a name, league, location or date is missing, a picture link is not a link, or two events in the list have the same name
- **THEN** nothing is saved and each problem is shown where it is

#### Scenario: One event fails
- **WHEN** one of several events is refused, for example because its name is taken
- **THEN** the others are saved and leave the window, and that event stays with the reason and can be saved again

### Requirement: Shared league and location
The "Add multiple" window for events SHALL let a superadmin pick a league and a location once. Every event in the list SHALL use them, also when they are changed later, except where the superadmin picked another league or location on the event itself.

#### Scenario: One event at another venue
- **WHEN** a superadmin picks a league and location for the list and another location on the second of three events
- **THEN** all three are created under that league, and only the second has the other location

### Requirement: Pasting events
The "Add multiple" window for events SHALL turn pasted text into events, one per line. A date at the end of a line, written like "Dec 14, 2024", "14 Dec 2024" or "2024-12-14", SHALL become the event's date and the rest its name. A line without a date it can read SHALL become an event with the whole line as its name and no date.

#### Scenario: Name and date
- **WHEN** a superadmin pastes "Ahon 15 - Dec 14, 2024"
- **THEN** an event named "Ahon 15" dated Dec 14, 2024 is in the list and nothing is saved

#### Scenario: Number in the name
- **WHEN** a superadmin pastes "Ahon 15 December 2024"
- **THEN** the event is named "Ahon 15 December 2024" and has no date

#### Scenario: Date that does not exist
- **WHEN** a superadmin pastes "Ahon 15 - Feb 30, 2024"
- **THEN** the whole line is the name and the event has no date

#### Scenario: Text not added yet
- **WHEN** a superadmin saves while the text box still has events that are not in the list
- **THEN** nothing is saved and the text box says to add them or clear the text

### Requirement: Unsaved events are kept
The "Add multiple" window for events SHALL keep the league, the location and the events being prepared when it is closed or another page is opened, until they are saved, removed or the console is reloaded. It SHALL NOT close or accept another save while events are being created. Each created event SHALL be marked "Created" before it leaves the list.

#### Scenario: Closing the window
- **WHEN** a superadmin closes the window with events in it and opens it again
- **THEN** the league, the location and the events are still there
