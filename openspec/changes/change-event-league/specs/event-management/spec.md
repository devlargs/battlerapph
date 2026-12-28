# event-management Delta

## ADDED Requirements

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

## REMOVED Requirements

### Requirement: League fixed after creation
**Reason**: A wrong league could not be corrected, and nothing depends on it staying fixed.
**Migration**: None. Existing events keep their league and can now be changed in the update form.
