# Spec Delta

## ADDED Requirements

### Requirement: Tournament bracket helpers
The package SHALL provide the single-elimination bracket rules shared by every app: the number of rounds for a bracket size, round names, each match's sides (stored for the opening round, otherwise the winner of the feeding match), the champion, and which half of the bracket (left, right, or the final) a match is drawn in.

#### Scenario: Sides from feeders
- **WHEN** opening match 1 is won by Shehyee and opening match 2 by Slockone
- **THEN** the sides of quarterfinal 1 are Shehyee on top and Slockone on the bottom

#### Scenario: Halves of a round
- **WHEN** the halves of the 8-match opening round of a 16-entrant bracket are requested
- **THEN** matches 1 to 4 are on the left and matches 5 to 8 on the right

#### Scenario: The final
- **WHEN** the half of the final is requested
- **THEN** it is the centre, on neither side
