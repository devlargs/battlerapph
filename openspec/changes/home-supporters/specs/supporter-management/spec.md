## ADDED Requirements

### Requirement: Supporter records
The system SHALL store supporters with a display name (1 to 80 characters), an optional amount greater than 0 with a three-letter currency code, an optional message of up to 500 characters, the date of support and a visible flag that defaults to visible.

#### Scenario: Amount without currency
- **WHEN** an admin saves a supporter with an amount but no currency
- **THEN** the save is refused

#### Scenario: Message too long
- **WHEN** an admin saves a supporter message of 501 characters
- **THEN** the save is refused

### Requirement: Who can read and change supporters
Anyone, signed in or not, SHALL be able to read visible supporters only. Admins and superadmins SHALL be able to add, edit, hide and unhide supporters and read hidden ones. Only superadmins SHALL be able to delete a supporter.

#### Scenario: Hidden supporter
- **WHEN** an admin hides a supporter
- **THEN** visitors no longer receive that supporter and admins still see it marked hidden

#### Scenario: Visitor tries to add a supporter
- **WHEN** a signed-in user with role `user` inserts a supporter
- **THEN** the insert is refused

#### Scenario: Admin deletes
- **WHEN** an admin (not superadmin) deletes a supporter
- **THEN** the delete is refused

### Requirement: Supporters page in the admin console
The admin console SHALL have a Supporters page listing all supporters newest first (by date of support) with name, amount, date and visibility, and SHALL let admins add, edit and hide or unhide a supporter, and superadmins delete one.

#### Scenario: Adding a supporter
- **WHEN** an admin adds "momoring", 25 USD, dated today, with a message
- **THEN** the supporter appears at the top of the list as visible
