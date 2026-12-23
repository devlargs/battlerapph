# Spec Delta

## MODIFIED Requirements

### Requirement: Bracket layout
The bracket page SHALL draw a two-sided bracket (see Two-sided bracket), each match showing its two sides, top and bottom (an emcee for 1 on 1, a team of two for 2 on 2), or "?" for a side not known yet. Rounds SHALL be named from the end: Finals, Semifinals, Quarterfinals, and "Elimination" for the opening round of a 16-entrant bracket; any other earlier round SHALL be named "Round of N".

#### Scenario: Round names for 16 entrants
- **WHEN** an admin opens a 16-entrant bracket
- **THEN** the left side shows Elimination, Quarterfinals and Semifinals columns, the right side shows Semifinals, Quarterfinals and Elimination columns, and Finals sits in the centre

#### Scenario: Round names for 32 entrants
- **WHEN** an admin opens a 32-entrant bracket
- **THEN** each side shows Round of 32, Round of 16, Quarterfinals and Semifinals columns, and Finals sits in the centre

#### Scenario: Which half a match is in
- **WHEN** an admin opens a 16-entrant bracket
- **THEN** opening matches 1 to 4 and quarterfinals 1 and 2 are on the left side, opening matches 5 to 8 and quarterfinals 3 and 4 are on the right side

#### Scenario: Undecided later rounds
- **WHEN** no opening match has a winner yet
- **THEN** every quarterfinal side shows "?"

## ADDED Requirements

### Requirement: Two-sided bracket
For every round before the Finals, the first half of its matches SHALL be drawn on the left side and the second half on the right side. The left side's rounds SHALL flow left to right, the right side's right to left, with the Finals in the centre. The sides SHALL be labelled "Left bracket" and "Right bracket", and lines SHALL join each pair of matches to the match they feed.

#### Scenario: Mirrored halves
- **WHEN** an admin opens an 8-entrant bracket
- **THEN** quarterfinals 1 and 2 feed semifinal 1 on the left, quarterfinals 3 and 4 feed semifinal 2 on the right, and both semifinals point into the Finals in the centre

### Requirement: Match form names sides by position
The match form SHALL be titled with the match's side of the bracket (Left bracket, Right bracket, or Finals), round and match number, and SHALL name its two sides "Top" and "Bottom", matching where they are drawn on the bracket.

#### Scenario: Opening a right-side match
- **WHEN** an admin opens opening match 6 of a 16-entrant bracket
- **THEN** the form is titled "Right bracket · Elimination · Match 6" and offers Top and Bottom sides

#### Scenario: Opening the final
- **WHEN** an admin opens the Finals match
- **THEN** the form is titled "Finals" and offers Top and Bottom sides
