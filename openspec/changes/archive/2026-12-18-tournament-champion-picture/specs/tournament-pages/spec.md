## ADDED Requirements

### Requirement: Champion picture
Wherever the website shows a decided tournament's champion (the tournament list, the tournament page's details and the bracket's champion slot), it SHALL show each champion emcee's picture beside the name, or a placeholder when that emcee has no picture. While the champion is shown as "Hidden" or "—", no picture SHALL be shown.

#### Scenario: Champion with a picture
- **WHEN** Batas won Isabuhay 2026 and has a picture
- **THEN** the list row, the tournament page and the bracket show Batas's picture next to "Batas"

#### Scenario: Champion without a picture
- **WHEN** the champion has no picture
- **THEN** a placeholder is shown in its place next to the name

#### Scenario: Results hidden
- **WHEN** Hide results is on
- **THEN** the champion shows "Hidden" with no picture
