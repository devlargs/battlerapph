# Spec Delta

## ADDED Requirements

### Requirement: Clearing the selection
While at least one line is selected, the selected-lines bar SHALL offer a "Deselect all" button, in both the Lyrics and Hidden lyrics tabs. Clicking it, or pressing Escape, SHALL deselect every line. It SHALL NOT change any line, create an undo step or count as an unsaved edit. While the video plays, following it SHALL continue afterwards.

#### Scenario: Several lines selected
- **WHEN** an admin selects three lines and clicks "Deselect all"
- **THEN** no line is selected, the lines are unchanged and the bar shows its hint again

#### Scenario: Nothing selected
- **WHEN** no line is selected
- **THEN** the bar does not offer "Deselect all"
