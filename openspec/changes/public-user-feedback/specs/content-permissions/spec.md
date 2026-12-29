# content-permissions Delta

## MODIFIED Requirements

### Requirement: Contacts and feedback are private
Contact messages SHALL be readable and updatable only by admins and deletable only by superadmins. Feedback SHALL be readable by its author and by admins, updatable by admins and deletable by superadmins. Neither SHALL accept direct inserts from clients. Anyone else SHALL be able to read feedback only through its author's user page, and only while that author shares it.

#### Scenario: Anonymous visitor reads contacts
- **WHEN** a caller with no session reads contact messages
- **THEN** no rows are returned

#### Scenario: Anonymous visitor reads the feedback of a sharing user directly
- **WHEN** a caller with no session reads feedback records directly
- **THEN** no rows are returned, even for a user who shares their feedback
