# venue-pages Specification

## Purpose
Defines the public list of venues (locations) where battles were held and each venue's page.

## Requirements

### Requirement: Venue list
`/locations` SHALL list venues by name (up to 100) with picture, region, name, province and address.

#### Scenario: Opening venues
- **WHEN** a visitor opens `/locations`
- **THEN** venues are listed alphabetically

### Requirement: Region filter
When venues span two or more regions, the list SHALL offer region chips ("All" plus each region with counts) that filter the list; a region with no venues SHALL say "No venues in this region".

#### Scenario: Choosing a region
- **WHEN** a visitor picks a region chip
- **THEN** only venues in that region are shown

### Requirement: Venue page
`/locations/<id or slug>` SHALL show the venue's name, place and address, the events held there with a total, and an embedded map when one is set. An unknown venue SHALL show "Venue not found".

#### Scenario: Venue with a map
- **WHEN** a visitor opens a venue that has a map set
- **THEN** the map is shown under "On the map"

### Requirement: Suggesting a venue correction

The venue page SHALL offer "Suggest a correction" in its header, a form where the visitor picks which fact is wrong ("Venue name", "Region", "Province", "Address", "Picture", "Map", "Events held here" or "Something else"), sees what is listed now for that fact, and describes the fix in free text. Sending SHALL need a signed-in account and a passing reCAPTCHA check, and SHALL store a pending location feedback item with the field `facts` whose content starts with the fact's name. Signed-out visitors SHALL be able to open the form and write; the send button SHALL open sign-in and keep the draft. A description that is empty or longer than 1,000 characters SHALL NOT be sent. "Your feedback" in settings SHALL label it "Venue · Facts" and link to the venue.

#### Scenario: Reporting a wrong address

- **WHEN** a signed-in fan opens "Suggest a correction" on a venue page, picks "Address", writes "It moved to 12 Rizal St" and sends it
- **THEN** a pending location feedback item with field `facts` and content "Address: It moved to 12 Rizal St" is stored, and the form says it was sent for review with a link to the settings page

#### Scenario: Seeing what is listed

- **WHEN** the fan picks "Province" on a venue with no province set
- **THEN** the form shows "Not recorded" as what is listed now

#### Scenario: Signed out

- **WHEN** a signed-out visitor writes a correction and presses the send button
- **THEN** sign-in opens and the text is still there afterwards

#### Scenario: In settings

- **WHEN** the fan opens "Your feedback" after sending a venue correction
- **THEN** the item reads "Venue · Facts" with the venue's name, linking to the venue page
