## ADDED Requirements

### Requirement: Main event switch
The battle form SHALL offer a "Set this battle as main event" switch when creating and when updating a battle, off for a new battle, except on a later part of a battle. Saving with it on SHALL make the battle its event's main event, replacing any other. Moving a battle to another event SHALL switch it off unless the admin switches it on again.

#### Scenario: Creating the main event
- **WHEN** an admin creates a battle with the switch on
- **THEN** the battle is its event's main event

#### Scenario: Switching it off
- **WHEN** an admin updates the main event battle, switches it off and saves
- **THEN** the event has no main event

#### Scenario: Moving the main event battle
- **WHEN** an admin moves a main event battle to another event without touching the switch
- **THEN** the battle is saved as not the main event, and the other event keeps its own main event

#### Scenario: Part
- **WHEN** an admin updates a battle that is a later part of another battle
- **THEN** the form shows no main event switch
