## ADDED Requirements

### Requirement: Order of an event's battles
An event page SHALL list its battles by YouTube views, most viewed first, then by name. A battle with no recorded views SHALL count as 0. The page's structured list of battles SHALL use the same order.

#### Scenario: Most viewed battle first
- **WHEN** a visitor opens an event whose battles have 50,000, 2,000,000 and 300,000 views
- **THEN** they are listed in the order 2,000,000, 300,000, 50,000

#### Scenario: Battles without views
- **WHEN** two battles of an event have no recorded views
- **THEN** they are listed after every battle with views, in name order

## MODIFIED Requirements

### Requirement: Event page
`/events/<id or slug>` SHALL show the event's date, location, number of battles, and its battles with thumbnail, matchup and views (when above 0), or "No battles logged yet". The location SHALL link to its venue page, as a link in the page as first served. When the event has a poster, the page SHALL show the whole poster, uncropped and at its own proportions, and activating it SHALL open the poster full size over the page until the visitor closes it.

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
