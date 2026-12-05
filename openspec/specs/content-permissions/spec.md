# content-permissions Specification

## Purpose
Defines who may read and change Battle Rap PH content through the database API, using three roles: user, admin and superadmin.

## Requirements

### Requirement: Public read access to content
Anyone, signed in or not, SHALL be able to read emcees, battles, events, leagues, locations, founders, reppins, techniques, judges, battle participants, verse lines, verse groups, references, featured battles, annotations and site settings.

#### Scenario: Anonymous visitor reads battles
- **WHEN** a caller with no session requests battles
- **THEN** the battles are returned

### Requirement: Admins create and edit content
Only callers whose profile role is admin or superadmin SHALL be able to insert or update content records (emcees, battles, events, leagues, locations, founders, reppins, techniques, judges) and their linking records.

#### Scenario: Plain user tries to add a league
- **WHEN** a signed-in user with role `user` inserts a league
- **THEN** the insert is refused

#### Scenario: Admin adds a league
- **WHEN** an admin inserts a league
- **THEN** the league is stored

### Requirement: Only superadmins delete core content
Deleting emcees, battles, events, leagues, locations, founders, reppins, techniques and judges SHALL succeed only for a superadmin. A delete by an admin SHALL remove nothing.

#### Scenario: Admin deletes a battle
- **WHEN** an admin deletes a battle
- **THEN** the battle still exists afterwards

#### Scenario: Superadmin deletes a battle
- **WHEN** a superadmin deletes a battle
- **THEN** the battle and its verse lines are removed

### Requirement: Admins manage linking records
Admins SHALL be able to insert, update and delete battle participants, emcee reppins and techniques, league founders, verse groups, verse references and featured battles.

#### Scenario: Admin removes a featured battle
- **WHEN** an admin deletes a featured battle entry
- **THEN** the entry is removed

### Requirement: Records in use cannot be deleted
A league or location used by an event, an event used by a battle, and an emcee who took part in a battle SHALL NOT be deletable while that use remains.

#### Scenario: Deleting an emcee with battles
- **WHEN** a superadmin deletes an emcee who appears in a battle
- **THEN** the delete fails with a "still in use" error

### Requirement: Verse lines are read-only
No caller SHALL be able to write verse lines directly; they always reflect the battle's saved verses.

#### Scenario: Direct line insert
- **WHEN** an admin inserts a verse line directly
- **THEN** the insert is refused

### Requirement: Author stamps cannot be spoofed
When a signed-in caller creates or updates a record, the system SHALL record that caller as creator (on insert) or last editor (on update), ignoring any author value supplied. The creator and creation time SHALL NOT change on update.

#### Scenario: Spoofed creator on an annotation
- **WHEN** a user inserts an annotation naming another user as its creator
- **THEN** the stored creator is the calling user

### Requirement: Contacts and feedback are private
Contact messages SHALL be readable and updatable only by admins and deletable only by superadmins. Feedback SHALL be readable by its author and by admins, updatable by admins and deletable by superadmins. Neither SHALL accept direct inserts from clients.

#### Scenario: Anonymous visitor reads contacts
- **WHEN** a caller with no session reads contact messages
- **THEN** no rows are returned

### Requirement: Site settings are admin-editable only
Site settings SHALL be readable by anyone, updatable by admins, and SHALL NOT be insertable or deletable by any client.

#### Scenario: Admin edits a setting
- **WHEN** an admin updates the About setting's content
- **THEN** the new content is stored
