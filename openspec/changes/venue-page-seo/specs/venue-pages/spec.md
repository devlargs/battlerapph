# Spec Delta

## MODIFIED Requirements

### Requirement: Venue page
`/locations/<id or slug>` SHALL show the venue's name, place and address, the events held there with a total, an embedded map when a Google Maps embed address is set, and an "Open in Google Maps" link when the venue's place on Google Maps is known. An address Google does not allow in a frame SHALL NOT be framed. An unknown venue SHALL show "Venue not found".

#### Scenario: Venue with a map
- **WHEN** a visitor opens a venue that has a map embed address set
- **THEN** the map is shown under "On the map", with an "Open in Google Maps" link to the same place

#### Scenario: Venue with only a map link
- **WHEN** a visitor opens a venue that has a Google Maps link and no embed address
- **THEN** "On the map" shows the link and no empty box

#### Scenario: Venue with no usable map
- **WHEN** a venue has neither an embed address nor a Google Maps link
- **THEN** "On the map" is not shown

## ADDED Requirements

### Requirement: Venue summary
A venue page with events SHALL open with a summary in the server HTML: how many events and battles were held there, the years they span, the first and the latest dated event, and up to three emcees with the most battles there, each with their number of battles. Events and emcees SHALL link to their pages. A battle in parts SHALL count once. When no emcee battled there more than once, the summary SHALL name up to three emcees who battled there instead. Parts that are not known SHALL be left out.

#### Scenario: Venue used for years
- **WHEN** a venue held 12 events and 80 battles from 2015 to 2024
- **THEN** the summary says "12 events and 80 battles from 2015 to 2024", links the first and latest event, and links the three emcees with the most battles there

#### Scenario: Venue used once
- **WHEN** a venue held one event and nobody battled twice
- **THEN** the summary links that event once and names three emcees who battled there, without calling them the most frequent

#### Scenario: Venue with no events
- **WHEN** a venue has no events
- **THEN** no summary is shown
