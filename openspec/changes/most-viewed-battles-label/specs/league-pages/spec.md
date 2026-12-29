## MODIFIED Requirements

### Requirement: League highlights
The league page SHALL list the league's 6 most viewed battles with their views under the heading "Most viewed battles", its 6 latest events with their dates, and all its tournaments, newest first, with their champions. Each SHALL link to its own page, and a section with nothing to show SHALL be left out. While the visitor hides results, champions SHALL read "Hidden".

#### Scenario: Most watched battles
- **WHEN** a league has more than 6 battles
- **THEN** the page lists under "Most viewed battles" the 6 with the most views, most viewed first

#### Scenario: Champion of a tournament
- **WHEN** a completed tournament of the league has a champion and results are not hidden
- **THEN** the tournament's row names the champion and links to the bracket

#### Scenario: Results hidden
- **WHEN** a visitor who hides results opens the league page
- **THEN** each decided champion reads "Hidden"

#### Scenario: League without tournaments
- **WHEN** a league has no tournaments
- **THEN** the page has no tournaments section

