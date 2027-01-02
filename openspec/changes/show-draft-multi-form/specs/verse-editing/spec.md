# Spec Delta

## ADDED Requirements

### Requirement: Editing a draft in the review
Each draft in the review SHALL have an Edit button that opens the multi form under its row, filled in with its syllables, sounds and colours. The form SHALL be scrolled into view when it opens.

#### Scenario: Lowest row
- **WHEN** an admin clicks Edit on the lowest visible row of a long review
- **THEN** the list scrolls until the form can be seen, and its first field has the focus

#### Scenario: Saving the edit
- **WHEN** an admin changes the syllables or sounds and clicks "Use this"
- **THEN** the draft is changed and ticked, and nothing is saved until the drafts are approved
