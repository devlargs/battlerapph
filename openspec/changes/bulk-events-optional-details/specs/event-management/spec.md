## MODIFIED Requirements

### Requirement: Adding multiple events
The Events page SHALL offer only superadmins an "Add multiple" button that opens a window for creating several events at once. Each event SHALL take a name and league, both required, and an optional location, date, picture link, video playlist link and "Date is an estimate" switch, which saves the same note as in the event form. Events SHALL be created as not complete. An event SHALL also be addable without pasting.

#### Scenario: Superadmin adds several events
- **WHEN** a superadmin adds three events with a name, league, location and date and saves
- **THEN** three events exist with those details, none complete, and the window closes

#### Scenario: Details left for later
- **WHEN** a superadmin adds an event with only a name and league and saves
- **THEN** the event exists without a location, date or picture, and is not complete

#### Scenario: Admin
- **WHEN** an admin who is not a superadmin opens the Events page
- **THEN** there is no "Add multiple" button, and Add still works

#### Scenario: Something missing
- **WHEN** a superadmin saves while a name or league is missing, a picture link is not a link, a video playlist link is not a YouTube playlist link, or two events in the list have the same name
- **THEN** nothing is saved and each problem is shown where it is

#### Scenario: One event fails
- **WHEN** one of several events is refused, for example because its name is taken
- **THEN** the others are saved and leave the window, and that event stays with the reason and can be saved again

### Requirement: Shared league
The "Add multiple" window for events SHALL let a superadmin pick a league once. Every event in the list SHALL use it, also when it is changed later, except where the superadmin picked another league on the event itself. The window SHALL NOT offer a location for the whole list: each event SHALL start without a location and may take its own.

#### Scenario: One event at another venue
- **WHEN** a superadmin picks a league for the list and a different location on each of two events
- **THEN** both are created under that league, each with its own location

#### Scenario: One event of another league
- **WHEN** a superadmin picks a league for the list and another league on the second of three events
- **THEN** only the second is created under the other league

#### Scenario: Location picked on one event only
- **WHEN** a superadmin picks a location on the first of two events and saves
- **THEN** both are created, the second without a location

### Requirement: Event form
The event form SHALL require a name and league, and offer a location, date, picture link, video playlist link, a note and a Complete switch. Location and date SHALL be required only when the Complete switch is on. The note SHALL be optional plain text of at most 500 characters that keeps its line breaks. Spaces around it SHALL be removed, and a blank note SHALL be saved as no note.

#### Scenario: No date
- **WHEN** an admin saves an event marked complete without a date
- **THEN** the form shows "At least one date is required"

#### Scenario: Incomplete event without details
- **WHEN** an admin updates an event that is not complete and has no location or date
- **THEN** it is saved without them

#### Scenario: Adding a note
- **WHEN** an admin updates an event with the note "Exact date unknown. Held sometime in March 2011."
- **THEN** the note is saved and is in the form the next time that event is opened

#### Scenario: Removing a note
- **WHEN** an admin clears the note of an event and saves
- **THEN** the event has no note

#### Scenario: Note too long
- **WHEN** an admin types a note of more than 500 characters and saves
- **THEN** the form says the note can have at most 500 characters and nothing is saved

## ADDED Requirements

### Requirement: Event video playlist
An event SHALL have an optional video playlist: a YouTube playlist link of its battles, offered in the event form and in the "Add multiple" events window. A link that is not a YouTube playlist link SHALL be refused, and a blank one SHALL be saved as no playlist.

#### Scenario: Adding a playlist
- **WHEN** an admin saves an event with "https://www.youtube.com/playlist?list=PL123"
- **THEN** the event has that playlist and the form shows it the next time it is opened

#### Scenario: Not a playlist
- **WHEN** an admin enters "https://www.youtube.com/watch?v=abc" as the playlist and saves
- **THEN** the form says it is not a YouTube playlist link and nothing is saved

#### Scenario: Removing the playlist
- **WHEN** an admin clears the playlist of an event and saves
- **THEN** the event has no playlist
