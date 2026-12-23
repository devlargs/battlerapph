## ADDED Requirements

### Requirement: Spoiler masking
When Hide results is on, the battle page SHALL hide the community vote counts, percentages and split bar, and the judges' picks and comments, showing the judges' names and a "Reveal results" button instead. Revealing SHALL show the results for that battle until the visitor leaves the page. The visitor's own vote, scorecard and reviews SHALL stay usable while results are hidden.

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on opens a judged battle
- **THEN** no vote counts, judge picks or judge comments are shown and a "Reveal results" button is

#### Scenario: Reveal
- **WHEN** that visitor presses "Reveal results"
- **THEN** the vote counts, judge picks and comments appear for that battle

#### Scenario: Next battle hidden again
- **WHEN** that visitor then opens another battle
- **THEN** its results are hidden
