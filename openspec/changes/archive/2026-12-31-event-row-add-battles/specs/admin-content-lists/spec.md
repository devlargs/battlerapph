# Spec Delta

## ADDED Requirements

### Requirement: Adding battles from an event row
Each row of the admin Events list SHALL offer superadmins an "Add battles" action that opens the same "Add multiple battles" window as the Battles page, with that row's event already picked. The window SHALL keep the list it already holds, and the event MAY still be changed in it. Other admins SHALL NOT see the action.

#### Scenario: Opening from a row
- **WHEN** a superadmin clicks "Add battles" on an event's row
- **THEN** "Add multiple battles" opens with that event picked and its poster shown

#### Scenario: List already started
- **WHEN** the window already holds battles prepared earlier and a superadmin opens it from another event's row
- **THEN** those battles stay in the list and the row's event is the picked event

#### Scenario: Not a superadmin
- **WHEN** an admin who is not a superadmin views the Events list
- **THEN** no row shows "Add battles"
