## MODIFIED Requirements

### Requirement: Venue page
`/locations/<id or slug>` SHALL show the venue's name, place and address, the events held there with a total, an embedded map when a Google Maps embed address is set, and an "Open in Google Maps" link when the venue's place on Google Maps is known. An address Google does not allow in a frame SHALL NOT be framed, and neither SHALL an embed address whose map description is cut short or malformed (one Google answers with an error instead of a map); the server HTML SHALL already leave such a frame out. A venue with neither SHALL leave no empty space for a map. An unknown venue SHALL show "Venue not found".

#### Scenario: Venue with a map
- **WHEN** a visitor opens a venue that has a map embed address set
- **THEN** the map is shown under "On the map", with an "Open in Google Maps" link to the same place

#### Scenario: Venue with only a map link
- **WHEN** a visitor opens a venue that has a Google Maps link and no embed address
- **THEN** "On the map" shows the link and no empty box

#### Scenario: Venue with a broken embed address
- **WHEN** a visitor opens a venue whose embed address was cut off part-way through its map description, but still names the place
- **THEN** no map frame and no Google error are shown, and "On the map" shows only the "Open in Google Maps" link

#### Scenario: Venue with no usable map
- **WHEN** a venue has neither an embed address nor a Google Maps link
- **THEN** "On the map" is not shown and the events take the full width of the page
