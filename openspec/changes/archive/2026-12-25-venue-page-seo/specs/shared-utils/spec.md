# Spec Delta

## ADDED Requirements

### Requirement: Google Maps addresses
The package SHALL tell whether an address is a Google Maps embed address, whether it is a Google Maps link, and read from an embed address the link to the place it shows and its coordinates. Coordinates SHALL be given only when the map is centred on a pin (at most 7 decimals).

#### Scenario: Embed address of a place
- **WHEN** given an embed address with a place id
- **THEN** it returns a link that opens that place on Google Maps

#### Scenario: Share link
- **WHEN** given `https://maps.app.goo.gl/abc`
- **THEN** it is a Google Maps link and not an embed address
