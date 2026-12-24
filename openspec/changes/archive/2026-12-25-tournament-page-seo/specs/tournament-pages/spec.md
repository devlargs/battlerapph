## ADDED Requirements

### Requirement: Tournament summary
A tournament page with a recorded champion SHALL say above its bracket who won, who they beat in the final and who lost in the semifinals, in the page as first served. While results are hidden the summary SHALL NOT be shown. A tournament without a champion SHALL have no summary.

#### Scenario: Decided tournament
- **WHEN** a crawler reads `/tournaments/isabuhay-2013`
- **THEN** the HTML says "Aklas won Isabuhay 2013, beating BLKD in the final. Semifinalists: Sinio, Flict-G."

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on opens that page
- **THEN** the summary is not shown until they reveal the results

#### Scenario: No champion yet
- **WHEN** a visitor opens a tournament whose final has no winner
- **THEN** no summary is shown

### Requirement: Bracket round headings
On a tournament page every round name in the bracket SHALL be a third-level heading under "The bracket". The two halves of a round SHALL be told apart in the heading's text for screen readers.

#### Scenario: Page outline
- **WHEN** a screen reader lists the headings of a 16-entrant tournament page
- **THEN** it finds Elimination, Quarterfinals and Semifinals for the left bracket and for the right bracket, and Finals

### Requirement: Previous and next tournament
A tournament page SHALL link to the same league's tournament before it and after it, by year commenced (or the year of its last date), each by name, in the page as first served. Tournaments of the same year SHALL follow each other by start date, then name. A side with no tournament SHALL be left out.

#### Scenario: Middle of the series
- **WHEN** a visitor opens Isabuhay 2014
- **THEN** the page links to Isabuhay 2013 as the previous tournament and Isabuhay 2015 as the next

#### Scenario: First of the series
- **WHEN** a visitor opens Isabuhay 2013
- **THEN** only the next tournament is linked

## MODIFIED Requirements

### Requirement: Bracket matches on the website
Each match SHALL show its top and bottom sides, each emcee linking to their profile, or "?" for a side not known yet. The winning side SHALL be marked and the losing side dimmed. A match with a bound battle SHALL link to that battle's page, and the link's text SHALL be the battle's name, without an ending that only repeats that it was a tournament battle (" - Isabuhay Tournament").

#### Scenario: Decided match
- **WHEN** Shehyee beat Bagsik in a match bound to the battle "Shehyee vs Bagsik"
- **THEN** Shehyee is marked as the winner, Bagsik is dimmed, and the match links to that battle with the text "Shehyee vs Bagsik"

#### Scenario: Battle name with a tournament ending
- **WHEN** a match is bound to the battle "Aklas vs J-Lem - Isabuhay Tournament"
- **THEN** its link reads "Aklas vs J-Lem"

#### Scenario: Undecided side
- **WHEN** a quarterfinal's feeding matches have no winners yet
- **THEN** both of its sides show "?"
