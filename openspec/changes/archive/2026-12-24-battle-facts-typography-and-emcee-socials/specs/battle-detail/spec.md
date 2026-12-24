## MODIFIED Requirements

### Requirement: Battle facts
The battle page SHALL show a "Battle facts" panel listing the battle's format, whether it is a promo battle, its league, event and date, its venue with the venue's address and its province and region, and every emcee in the battle. The league, event, venue and each emcee SHALL link to their pages, as links in the page as first served. A fact the archive does not hold SHALL be left out, not shown blank. The panel's values SHALL be set in the page's reading typeface, not the monospace data face, with numbers in aligned (tabular) figures.

#### Scenario: Venue shown
- **WHEN** a visitor opens a battle whose event has a venue
- **THEN** the facts panel shows the venue's name linking to its venue page, its address and its province and region

#### Scenario: Team battle lists everyone
- **WHEN** a visitor opens a 2 vs 2 battle with four emcees
- **THEN** the facts panel shows the format "2 vs 2" and all four emcees, each linking to their profile

#### Scenario: Missing region
- **WHEN** a battle's venue has no region recorded
- **THEN** the facts panel shows the province without a blank or placeholder for the region

#### Scenario: Promo battle
- **WHEN** a visitor opens a battle marked as a promo battle
- **THEN** the facts panel says it is a promo battle

#### Scenario: One typeface for values
- **WHEN** a visitor opens any battle page
- **THEN** the facts panel's names, links, addresses, dates and counts all appear in the reading typeface, with counts in aligned figures
