# dev-stats Specification

## Purpose
Gives superadmins a view of how many records have pictures and how many of those pictures are in the new storage.

## Requirements

### Requirement: Superadmin only
Dev Stats SHALL be shown only to superadmins; an admin who opens it SHALL be sent back to the console start, and the underlying numbers SHALL be refused to non-admins.

#### Scenario: Admin opens Dev Stats
- **WHEN** an admin who is not a superadmin opens the Dev Stats address
- **THEN** they are sent to the console start page

### Requirement: Picture coverage
For emcees, battles, events, leagues, locations, reppins, founders and users, Dev Stats SHALL show the total rows, rows with a picture, and how many of those pictures are in the new storage versus older links.

#### Scenario: Legacy pictures
- **WHEN** 10 emcees have pictures and 4 are in the new storage
- **THEN** the chart shows 4 in storage and 6 legacy for emcees
