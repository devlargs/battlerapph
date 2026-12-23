## MODIFIED Requirements

### Requirement: Event page
`/events/<id or slug>` SHALL show the event's date, location, number of battles, and its battles by name with thumbnail, matchup and views (when above 0), or "No battles logged yet". The location SHALL link to its venue page, as a link in the page as first served. When the event has a poster, the page SHALL show the whole poster, uncropped and at its own proportions, and activating it SHALL open the poster full size over the page until the visitor closes it.

#### Scenario: Event without battles
- **WHEN** a visitor opens an event with no battles
- **THEN** the page says "No battles logged yet"

#### Scenario: Opening the venue
- **WHEN** a visitor clicks the location on an event page
- **THEN** that venue's page opens

#### Scenario: Wide poster
- **WHEN** a visitor opens an event whose poster is wider than it is tall
- **THEN** the whole poster is visible, with no part cut off

#### Scenario: Viewing the poster full size
- **WHEN** a visitor clicks or taps the poster
- **THEN** the poster opens full size over the page, and Escape or the close button returns to the page

#### Scenario: Event without a poster
- **WHEN** a visitor opens an event that has no poster
- **THEN** a placeholder shows in its place and nothing opens when it is clicked
