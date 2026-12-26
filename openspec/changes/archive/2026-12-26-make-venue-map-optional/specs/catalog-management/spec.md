# Spec Delta

## ADDED Requirements

### Requirement: Locations without a Google map
The location form SHALL mark the map embed address and the Google Maps link as optional, and SHALL store either one as empty when "N/A" (in any letter case) is entered. Phone and email SHALL start as "N/A" when the location has none recorded, including on a new location.

#### Scenario: Venue that is not on Google Maps
- **WHEN** an admin creates a location with a name, address and province and leaves both map fields empty
- **THEN** the location is saved with no map, and its phone and email are "N/A"

#### Scenario: N/A as the map
- **WHEN** an admin enters "N/A" in a map field and saves
- **THEN** the location is saved with that map field empty
