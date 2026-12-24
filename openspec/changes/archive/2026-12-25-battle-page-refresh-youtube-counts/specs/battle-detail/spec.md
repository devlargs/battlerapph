## ADDED Requirements

### Requirement: Counts recounted on visit
When a visitor opens a battle page whose video was never counted or was last counted 24 hours ago or more, the page SHALL ask for a recount once, after it is shown, and SHALL replace the views, likes and counted date in the facts panel with the answer without a reload. The request SHALL NOT delay the page or the video. When the recount is refused or fails, the page SHALL keep the counts it has and show no error. Counts under 24 hours old SHALL cause no request.

#### Scenario: Old counts
- **WHEN** a visitor opens a battle last counted three days ago
- **THEN** the facts panel first shows the stored counts, then the new counts with today's date

#### Scenario: Recent counts
- **WHEN** a visitor opens a battle counted two hours ago
- **THEN** no recount is requested

#### Scenario: Recount fails
- **WHEN** the recount is refused or YouTube does not answer
- **THEN** the facts panel keeps the stored counts and their date, and no error is shown
