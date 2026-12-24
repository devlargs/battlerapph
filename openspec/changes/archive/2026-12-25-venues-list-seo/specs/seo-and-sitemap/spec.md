# Spec Delta

## ADDED Requirements

### Requirement: Venues list snippet
The description of `/locations` SHALL give the number of venues, the number of regions they are in, the venue that held the most events with its event count, and the most used venue outside that venue's region. Parts that are not known SHALL be left out. The structured data SHALL list every venue on the page, in page order, each as a place with its name, page address and postal address.

#### Scenario: Description
- **WHEN** a search engine opens `/locations` and there are 61 venues in 7 regions, B-Side having held the most events
- **THEN** the description contains "61 venues across 7 regions" and names B-Side with its number of events

#### Scenario: Venue entries
- **WHEN** a search engine reads the structured data of `/locations` showing 61 venues
- **THEN** it finds the breadcrumbs Home and Venues and a list of 61 places, each with a name and an address
