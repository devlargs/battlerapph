## ADDED Requirements

### Requirement: Venue search
`/locations` SHALL offer a search field that narrows the list as the visitor types to venues whose name, region, province or address contain every word typed, in any order, ignoring case, accents and punctuation. The initials of a region name of three or more words SHALL find that region's venues.

#### Scenario: Searching by city
- **WHEN** a visitor types "makati"
- **THEN** only venues with Makati in their name, place or address are listed, under their region, and the total is their number

#### Scenario: Accents and punctuation
- **WHEN** a visitor types "paranaque" or "b side"
- **THEN** venues in Parañaque, or the venue B-Side, are listed

#### Scenario: Words from different facts
- **WHEN** a visitor types "cebu bar"
- **THEN** a venue named "Apollo Sports Bar" in Cebu is listed

#### Scenario: Region initials
- **WHEN** a visitor types "NCR"
- **THEN** the venues of the National Capital Region are listed

### Requirement: Venue search results
Matching venues SHALL stay grouped by region, and the page's total, the region links and each region's count SHALL cover only them. Words that appear in a venue's name, province or address as typed, ignoring case, SHALL be marked. When no venue matches, the page SHALL say so and offer to clear the search.

#### Scenario: Counts follow the search
- **WHEN** a visitor's search matches 3 venues in 2 regions
- **THEN** the total reads 3 and there are 2 region links whose counts add up to 3

#### Scenario: Nothing matches
- **WHEN** a visitor types "zzzz"
- **THEN** the page says no venues match "zzzz", and "Clear search" brings every venue back

### Requirement: Venue search address
The search SHALL be kept in the address as `q` and SHALL be left out when empty. Opening such an address SHALL show the matching venues in the server HTML, and SHALL NOT be answered with a cached copy of a different search. The page SHALL then be marked `noindex, follow` with `/locations` as its canonical address. Region links SHALL keep the search.

#### Scenario: Shared search
- **WHEN** someone opens `/locations?q=cebu`
- **THEN** the server HTML lists only the venues that match "cebu", the field holds "cebu", and the page is marked `noindex, follow`

#### Scenario: Search that is a number
- **WHEN** someone opens `/locations?q=21`
- **THEN** the field holds "21" and Raised 21 is listed

#### Scenario: Region link during a search
- **WHEN** a visitor searches "bar" and taps a region link
- **THEN** the page moves to that region and the search stays
