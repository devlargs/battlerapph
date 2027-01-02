# event-management Specification

## Purpose
Defines how admins list, create and edit events, and the rules that apply to an event once it is created.

## Requirements

### Requirement: Event list
The Events page SHALL search by name, filter by completeness, sort by name or date, and show league, location ("N/A" if none), date, main event ("N/A" if none), number of battles, videos and picture. The Videos column SHALL read "videos/battles": how many of the event's battles have a video, out of all of them. A battle uploaded in parts SHALL count once and SHALL have a video when any of its parts has one. Promo battles SHALL count.

#### Scenario: Sorting by date
- **WHEN** an admin sorts by date
- **THEN** events are ordered by their date

#### Scenario: Main event shown
- **WHEN** an event has a main event
- **THEN** its row shows that battle's name in the Main Event column

#### Scenario: No main event
- **WHEN** an event has no main event
- **THEN** its Main Event column shows "N/A"

#### Scenario: Some battles have a video
- **WHEN** an event has 10 battles and 3 of them have a video
- **THEN** its row shows "10" under Battles and "3/10" under Videos

#### Scenario: No battles
- **WHEN** an event has no battles
- **THEN** its row shows "0" under Battles and "0/0" under Videos

#### Scenario: Battle in two parts
- **WHEN** an event's only battle was uploaded in two parts, each with a video
- **THEN** its row shows "1" under Battles and "1/1" under Videos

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

### Requirement: Battle videos filter
The Events page SHALL offer a "Battle videos" dropdown in the Advanced filters panel with the options "No battles yet", "No videos yet" (has battles, none with a video), "Some videos missing" (at least one battle with a video and one without) and "All videos added". Picking several SHALL list the events that match any of them. It SHALL combine with the search, the other filters and sorting, and Clear filters SHALL empty it.

#### Scenario: Events with work left
- **WHEN** events show 0/0, 0/10, 3/10 and 10/10 and an admin picks "No videos yet" and "Some videos missing"
- **THEN** only the events showing 0/10 and 3/10 are listed

#### Scenario: Events without battles
- **WHEN** an admin picks "No battles yet"
- **THEN** only events showing 0/0 are listed, not those showing 0/10

#### Scenario: Nothing matches
- **WHEN** an option is picked and no event matches
- **THEN** the list says no events match the filters

### Requirement: Estimated date switch
The event form SHALL offer a "Date is an estimate" switch, both when creating and when updating an event. Turning it on SHALL add "Event date is an estimate; no publicly available source fully confirms it." to the note, on its own line after any text already there. Turning it off SHALL remove that sentence and keep the rest of the note. The switch SHALL be on exactly when the note contains the sentence.

#### Scenario: Empty note
- **WHEN** an admin turns on "Date is an estimate" with an empty note and saves
- **THEN** the event's note is "Event date is an estimate; no publicly available source fully confirms it."

#### Scenario: Note with other text
- **WHEN** the note says "Held in Quezon City." and an admin turns the switch on, then off
- **THEN** the sentence is added on a new line below that text, then removed, leaving "Held in Quezon City."

#### Scenario: Event that already has the sentence
- **WHEN** an admin opens the update form of an event whose note contains the sentence
- **THEN** the switch is on

#### Scenario: Sentence deleted by hand
- **WHEN** the switch is on and an admin clears the note
- **THEN** the switch turns off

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
The "Add multiple" window for events SHALL keep the league and the events being prepared, with their locations, when it is closed or another page is opened, until they are saved, removed or the console is reloaded. It SHALL NOT close or accept another save while events are being created. Each created event SHALL be marked "Created" before it leaves the list.

#### Scenario: Closing the window
- **WHEN** a superadmin closes the window with events in it and opens it again
- **THEN** the league and the events with their locations are still there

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

### Requirement: Adding a location from the Events page
The Location field of the event form and of each event in the "Add multiple" window SHALL offer, at the end of its list, a choice to add a new location. When the typed text matches no location's name exactly (ignoring case), the choice SHALL name that text. Picking it SHALL open a New location form over the current one, without closing it or losing its values, with the name filled from the typed text. The form SHALL require a name, an address and a province picked from the list, and MAY take a Google Maps link, which SHALL be refused when it is not a Google Maps address. Saving SHALL create the location as not complete, with phone and email "N/A", no map embed and no picture, and SHALL pick it in the Location field it was opened from. Cancelling SHALL leave that field unchanged.

#### Scenario: New venue while editing an event
- **WHEN** an admin types "Lugar Uno" in the event form's Location field, picks "Add "Lugar Uno" as a new location", enters an address and province and saves
- **THEN** the location "Lugar Uno" exists, not complete, with phone and email "N/A", and the event form is still open with its other values, showing "Lugar Uno" as the location

#### Scenario: New venue for one of several events
- **WHEN** a superadmin adds a new location from the Location field of the second event in the "Add multiple" window
- **THEN** only the second event gets the new location, and the other events keep theirs

#### Scenario: Cancelling
- **WHEN** an admin opens the New location form from a Location field that already shows a location and cancels
- **THEN** no location is created and the field still shows the location it had

#### Scenario: Missing province
- **WHEN** an admin saves the New location form without picking a province
- **THEN** nothing is saved and the form asks for a province

#### Scenario: Name already in the list
- **WHEN** an admin types the exact name of an existing location
- **THEN** that location is offered and the add choice does not repeat its name
