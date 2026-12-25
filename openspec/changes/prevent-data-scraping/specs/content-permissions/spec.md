# Spec Delta

## ADDED Requirements

### Requirement: Content reads are limited to the site and admins
Emcees, battles, events, leagues, locations, founders, reppins, techniques, judges, battle participants, tournaments and their matches and entrants, verse groups, references, featured battles, former slugs, annotations and the records view SHALL be readable through the database API only by the site, presenting its site key, and by admins. Anonymous callers and signed-in users who are not admins SHALL get no rows or a permission error.

#### Scenario: Anonymous caller lists battles
- **WHEN** a caller with no session requests battles without their lyric fields
- **THEN** no battles are returned

#### Scenario: Plain user lists emcees
- **WHEN** a signed-in user with role `user` requests emcees
- **THEN** no emcees are returned

#### Scenario: The site opens a battle page
- **WHEN** the site, presenting its site key, asks for one battle's details
- **THEN** the battle is returned with its lyrics

#### Scenario: Admin opens a list in the console
- **WHEN** an admin requests battles
- **THEN** the battles are returned

#### Scenario: Author reads back their annotation
- **WHEN** a signed-in user reads an annotation they wrote
- **THEN** it is returned

#### Scenario: Another user's annotation
- **WHEN** a signed-in user with role `user` reads the annotations table for rows they did not write
- **THEN** none are returned

## REMOVED Requirements

### Requirement: Public read access to content
**Reason**: Reading content with the public key let anyone copy the archive straight from the database, at any speed and outside anything the site can count or limit.
**Migration**: Visitors and the app read the archive through the site's pages and its read address (`archive-read-access`). The site reads with its site key. Admins keep reading tables as before. Lyrics still reach the public only one battle or one bounded page of lines per read, as "Lyrics are not bulk-readable" requires.
