# Spec Delta

## MODIFIED Requirements

### Requirement: Public read access to content
Anyone, signed in or not, SHALL be able to read emcees, battles, events, leagues, locations, founders, reppins, techniques, judges, battle participants, verse groups, references, featured battles, annotations and site settings. Lyrics and verse lines SHALL reach the public only through the site's functions, one battle or a bounded page of lines per call.

#### Scenario: Anonymous visitor reads battles
- **WHEN** a caller with no session requests battles without their lyric fields
- **THEN** the battles are returned

#### Scenario: Anonymous visitor opens a battle page
- **WHEN** a caller with no session asks the site for one battle's details
- **THEN** the battle is returned with its lyrics

## ADDED Requirements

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
