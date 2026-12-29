## ADDED Requirements

### Requirement: Emcee battle outcomes hidden
While Hide results is on and the visitor has not revealed them, every row of the emcee's battle history SHALL show the battle's YouTube thumbnail, or an empty placeholder when it has no video, in place of the win, loss or draw marker. The markers SHALL stay in the page as first served, but SHALL NOT be visible while the page loads for a visitor with Hide results on. The FlipTop 1v1 career record SHALL stay visible.

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on opens an emcee with won, lost and promo battles
- **THEN** no row shows "W", "L" or "D"

#### Scenario: Setting off
- **WHEN** a visitor with Hide results off opens an emcee
- **THEN** the outcome markers and "Records by format" are shown with no notice

### Requirement: Records by format hidden
While an emcee's results are hidden, the "Records by format" section SHALL be replaced by a notice that results are hidden with a "Reveal results" button. Revealing SHALL show the section and the outcome markers for that emcee until the visitor leaves the page. When no battle has an outcome to hide, no notice SHALL be shown.

#### Scenario: Results revealed
- **WHEN** a visitor with Hide results on presses "Reveal results" on an emcee's profile
- **THEN** the outcome markers and "Records by format" are shown

#### Scenario: Another emcee
- **WHEN** the visitor reveals one emcee's results and then opens another emcee
- **THEN** the other emcee's results are hidden

### Requirement: Battle history correction keeps hidden results hidden
While an emcee's results are hidden, the battle history correction form SHALL list each battle with "Result hidden" instead of its result.

#### Scenario: Decided battle picked
- **WHEN** results are hidden and the visitor picks a decided battle in the form
- **THEN** the form lists it with "Result hidden", not "Won" or "Lost"
