# content-permissions Specification

## Purpose
Defines who may read and change Battle Rap PH content through the database API, using three roles: user, admin and superadmin.

## Requirements

### Requirement: Public read access to content
Anyone, signed in or not, SHALL be able to read emcees, battles, events, leagues, locations, founders, reppins, techniques, judges, battle participants, verse groups, references, featured battles, annotations and site settings. Lyrics and verse lines SHALL reach the public only through the site's functions, one battle or a bounded page of lines per call.

#### Scenario: Anonymous visitor reads battles
- **WHEN** a caller with no session requests battles without their lyric fields
- **THEN** the battles are returned

#### Scenario: Anonymous visitor opens a battle page
- **WHEN** a caller with no session asks the site for one battle's details
- **THEN** the battle is returned with its lyrics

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
Contact messages SHALL be readable and updatable only by admins and deletable only by superadmins. Feedback SHALL be readable by its author and by admins, updatable by admins and deletable by superadmins. Neither SHALL accept direct inserts from clients. Anyone else SHALL be able to read feedback only through its author's user page, and only while that author shares it.

#### Scenario: Anonymous visitor reads contacts
- **WHEN** a caller with no session reads contact messages
- **THEN** no rows are returned

#### Scenario: Anonymous visitor reads the feedback of a sharing user directly
- **WHEN** a caller with no session reads feedback records directly
- **THEN** no rows are returned, even for a user who shares their feedback

### Requirement: Site settings are admin-editable only
Site settings SHALL be readable by anyone, updatable by admins, and SHALL NOT be insertable or deletable by any client.

#### Scenario: Admin edits a setting
- **WHEN** an admin updates the About setting's content
- **THEN** the new content is stored

### Requirement: Lyrics are not bulk-readable
Direct database reads of a battle's lyric fields (lines, rhyme tags, transcript) and of verse lines SHALL be refused for anonymous callers and for signed-in users who are not admins. Admins SHALL be able to read the lyric fields of at most 100 battles per request; a non-admin asking the same SHALL be refused.

#### Scenario: Anonymous bulk read of lyrics
- **WHEN** a caller with no session requests battles with their lyric lines
- **THEN** the request is refused with a permission error

#### Scenario: Signed-in user reads verse lines directly
- **WHEN** a signed-in user with role `user` reads verse lines directly
- **THEN** the request is refused with a permission error

#### Scenario: Admin opens the verse editor
- **WHEN** an admin loads a battle's lyrics for editing
- **THEN** the lines, rhyme tags and transcript are returned

#### Scenario: Too many battles at once
- **WHEN** an admin asks for the lyrics of more than 100 battles in one request
- **THEN** the request is refused

### Requirement: Multi sounds belong to admins
Only callers whose profile role is admin or superadmin SHALL be able to read, add, change or delete multi sound entries.

#### Scenario: Visitor reads entries
- **WHEN** a caller with no session, or a signed-in user with role `user`, requests the multi sounds
- **THEN** no entry is returned

#### Scenario: Plain user adds an entry
- **WHEN** a signed-in user with role `user` inserts an entry
- **THEN** the insert is refused

#### Scenario: Admin deletes an entry
- **WHEN** an admin who is not a superadmin deletes an entry
- **THEN** the entry is removed
