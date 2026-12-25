# image-storage Delta

## ADDED Requirements

### Requirement: Stored pictures are cached for one year
Every picture in the `images` bucket SHALL be stored with a cache lifetime of one year (31536000 seconds). A changed picture SHALL get a new address rather than replace the file at the old one.

#### Scenario: Imported picture
- **WHEN** a browser downloads a picture that was imported from the old system
- **THEN** the response says `cache-control: public, max-age=31536000`

#### Scenario: Battle thumbnail
- **WHEN** an admin stores a video's thumbnail as a battle's picture
- **THEN** it is stored with the one-year lifetime

### Requirement: Sizes in picture addresses are true
When the address of a picture in the `images` bucket states a width and height, they SHALL be the size at which the picture is displayed. Correcting an address SHALL update every record that uses the picture and SHALL keep the record's small copies.

#### Scenario: Wrong size in an address
- **WHEN** the correcting script finds an event poster of 864 by 1080 whose address states 1440 by 1800
- **THEN** the poster is stored under an address that states 864 by 1080, the event uses that address and its card copy, and the old address is gone

#### Scenario: Looking before changing
- **WHEN** the script runs without the option to apply changes
- **THEN** it lists the pictures it would change and changes nothing
