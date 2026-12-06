# Spec Delta

## ADDED Requirements

### Requirement: No unsaved line corrections
Watch mode SHALL NOT offer a control to suggest a correction to a lyric line, or mark a line as pending review, until such a correction is stored for admins to review. The site SHALL NOT tell visitors that corrections are sent from a transcript while no such control exists.

#### Scenario: Viewing a line
- **WHEN** a visitor views lyrics in watch mode
- **THEN** no line offers a correction control and no line shows "pending review"

#### Scenario: Footer submissions copy
- **WHEN** a visitor opens the Submissions & contact dialog
- **THEN** it does not claim corrections can be sent from a battle transcript
