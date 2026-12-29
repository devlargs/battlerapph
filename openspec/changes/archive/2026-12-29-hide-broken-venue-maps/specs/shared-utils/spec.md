## MODIFIED Requirements

### Requirement: Google Maps addresses
The package SHALL tell whether an address is a Google Maps embed address, whether it is a Google Maps link, and read from an embed address the link to the place it shows and its coordinates. Coordinates SHALL be given only when the map is centred on a pin (at most 7 decimals). An embed address whose map description (`pb`) is cut short or malformed SHALL NOT count as an embed address, nor as a Google Maps link, but the place link SHALL still be read from it when it names the place.

#### Scenario: Embed address of a place
- **WHEN** given an embed address with a place id
- **THEN** it returns a link that opens that place on Google Maps

#### Scenario: Share link
- **WHEN** given `https://maps.app.goo.gl/abc`
- **THEN** it is a Google Maps link and not an embed address

#### Scenario: Cut-off embed address
- **WHEN** given an embed address whose `pb` announces 18 parts and holds 17, with a place id
- **THEN** it is neither an embed address nor a Google Maps link, and its place link opens that place
