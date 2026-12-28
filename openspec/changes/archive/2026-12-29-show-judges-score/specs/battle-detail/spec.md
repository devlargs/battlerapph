## ADDED Requirements

### Requirement: Judges' score on the winner's card
When a battle has a recorded winner and judges' votes, the winning side's card SHALL show the judges' decision beside "Winner" as "Judges <votes for the winner>-<all other votes>", the same count the search description gives. When no judges' votes are recorded, when none went to the winner, or when no card shows a result, no score SHALL be shown. While Hide results is on and the visitor has not revealed the results, the score SHALL NOT be shown, also not while the page loads.

#### Scenario: Judged battle
- **WHEN** a visitor opens a battle Poison13 won against Keelan with 6 of 7 judges' votes
- **THEN** Poison13's card reads "Winner" and "Judges 6-1", and Keelan's card shows no score

#### Scenario: Unanimous decision
- **WHEN** all 5 judges voted for the winner
- **THEN** the winner's card reads "Judges 5-0"

#### Scenario: No judging data
- **WHEN** a visitor opens a battle with a recorded winner and no judges' votes
- **THEN** the winner's card reads "Winner" without a score

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on opens a judged battle
- **THEN** no score is shown until they reveal the results
