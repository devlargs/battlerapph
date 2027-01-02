## ADDED Requirements

### Requirement: Ticking all drafts
The review SHALL show how many of its drafts are ticked, and SHALL have a Select all and a Deselect all button that tick and untick every draft in the review. Drafts outside the review SHALL NOT change. Where two drafts overlap, Select all SHALL keep the one that was ticked.

#### Scenario: Select all
- **WHEN** two of five drafts are ticked and an admin presses Select all
- **THEN** all five are ticked and can be approved together, and nothing is saved yet

#### Scenario: Deselect all
- **WHEN** an admin presses Deselect all
- **THEN** no draft is ticked, and all of them stay in the review
