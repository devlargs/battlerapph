# Spec Delta

## ADDED Requirements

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
