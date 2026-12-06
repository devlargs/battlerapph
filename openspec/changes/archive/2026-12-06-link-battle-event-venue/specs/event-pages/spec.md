# Spec Delta

## MODIFIED Requirements

### Requirement: Event page
`/events/<id or slug>` SHALL show the event's date, location, number of battles, and its battles by name with thumbnail, matchup and views (when above 0), or "No battles logged yet". The location SHALL link to its venue page, as a link in the page as first served.

#### Scenario: Event without battles
- **WHEN** a visitor opens an event with no battles
- **THEN** the page says "No battles logged yet"

#### Scenario: Opening the venue
- **WHEN** a visitor clicks the location on an event page
- **THEN** that venue's page opens
