## MODIFIED Requirements

### Requirement: Locations
The Locations page SHALL search by name, filter by completeness, show a map preview, and edit name, address, map embed address (a pasted map embed snippet is reduced to its whole address, even when the address holds an apostrophe), Google Maps link, phone, email, province (required), picture and Complete. The region SHALL be set from the province. A map embed address that is not a Google Maps embed SHALL be refused, and so SHALL an embed address whose map description is cut short or malformed, and so SHALL a Google Maps link that is not a Google Maps address. Both MAY be empty.

#### Scenario: Pasting a map snippet
- **WHEN** an admin pastes a full map embed snippet into the map embed field
- **THEN** only its address is kept

#### Scenario: Pasting a snippet for a name with an apostrophe
- **WHEN** an admin pastes the snippet Google gives for "Yam's Pool", whose address holds `Yam's`
- **THEN** the whole address is kept, not the part before the apostrophe

#### Scenario: Cut-off embed address
- **WHEN** an admin enters an embed address that was cut off part-way through its map description
- **THEN** the form says the embed address is incomplete and asks for the full snippet again, and does not save

#### Scenario: Share link as an embed
- **WHEN** an admin enters `https://maps.app.goo.gl/…` as the map embed address
- **THEN** the form explains that a share link belongs in the Google Maps link field and does not save

#### Scenario: Share link
- **WHEN** an admin enters `https://maps.app.goo.gl/…` as the Google Maps link
- **THEN** it is saved and the venue page's "Open in Google Maps" uses it
