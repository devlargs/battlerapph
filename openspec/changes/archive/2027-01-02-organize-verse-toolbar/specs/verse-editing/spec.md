## ADDED Requirements

### Requirement: Collapsing every speaker's lines
The editor SHALL have a "Collapse all" button that collapses every run of two or more lines in a row by one speaker in the open tab. Once all of them are collapsed it SHALL say "Expand all" and expand them. It SHALL be disabled when the open tab has no such run. The line at the top of the list, or the collapsed row that has it, SHALL stay at the top. It SHALL NOT change any line, the selection or the other tab, create an undo step or count as an unsaved edit.

#### Scenario: Outline of a battle
- **WHEN** an admin clicks "Collapse all" in a battle whose speakers take long turns
- **THEN** each turn is one row, and the button says "Expand all"

#### Scenario: Expanding all
- **WHEN** every turn is collapsed and an admin clicks "Expand all"
- **THEN** every line is shown again, unchanged

#### Scenario: Some already collapsed
- **WHEN** one of three turns is collapsed
- **THEN** the button says "Collapse all", and clicking it collapses the other two

#### Scenario: Nothing to collapse
- **WHEN** no two lines in a row in the open tab have the same speaker
- **THEN** the button is disabled

### Requirement: Verse editor toolbar
The toolbar SHALL keep its controls in named groups: editing (undo, redo, Add line, Generate verse range) and search in the first row, and the list's view (Collapse all, and the Timestamps, Speakers and Rounds switches) and multis (Highlight multis, Find multis, Review multis) in the second. The speaker and round managers SHALL open from buttons beside their switches named "Manage speakers" and "Manage rounds". On a narrow screen groups SHALL continue on the next line, with no control cut off.

#### Scenario: Managing rounds
- **WHEN** an admin clicks "Manage rounds" beside the Rounds switch
- **THEN** the round manager opens

#### Scenario: Narrow editor
- **WHEN** the editor is too narrow for a row
- **THEN** the groups that do not fit continue below, and every control can be reached
