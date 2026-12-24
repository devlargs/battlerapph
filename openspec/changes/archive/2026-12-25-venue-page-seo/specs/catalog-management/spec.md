# Spec Delta

## MODIFIED Requirements

### Requirement: Locations
The Locations page SHALL search by name, filter by completeness, show a map preview, and edit name, address, map embed address (a pasted map embed snippet is reduced to its address), Google Maps link, phone, email, province (required), picture and Complete. The region SHALL be set from the province. A map embed address that is not a Google Maps embed SHALL be refused, and so SHALL a Google Maps link that is not a Google Maps address. Both MAY be empty.

#### Scenario: Pasting a map snippet
- **WHEN** an admin pastes a full map embed snippet into the map embed field
- **THEN** only its address is kept

#### Scenario: Share link as an embed
- **WHEN** an admin enters `https://maps.app.goo.gl/…` as the map embed address
- **THEN** the form explains that a share link belongs in the Google Maps link field and does not save

#### Scenario: Share link
- **WHEN** an admin enters `https://maps.app.goo.gl/…` as the Google Maps link
- **THEN** it is saved and the venue page's "Open in Google Maps" uses it
