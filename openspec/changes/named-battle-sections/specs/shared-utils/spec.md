## ADDED Requirements

### Requirement: Battle round names
The package SHALL provide the round numbers reserved for the sections Intro (before round 1), Judging and Results (after every numbered round), a short and a full name for any round, a check for numbered rounds, and reading a round from typed text.

#### Scenario: Names
- **WHEN** the names of round 2 and of Judging are requested
- **THEN** the short names are "R2" and "Judging" and the full names "Round 2" and "Judging"

#### Scenario: Order
- **WHEN** Results, round 3, Intro, Judging and round 1 are sorted by number
- **THEN** the order is Intro, round 1, round 3, Judging, Results

#### Scenario: Typed text
- **WHEN** "intro", "R6", "6", "0" and "Halftime" are read
- **THEN** the results are Intro, round 6, round 6, nothing and nothing
