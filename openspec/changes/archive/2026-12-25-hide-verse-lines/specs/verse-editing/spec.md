## ADDED Requirements

### Requirement: Hiding lines
Admins SHALL be able to hide a line and show it again from its row, and do the same for every selected line from the selected-lines bar. The bar SHALL offer Hide while any selected line is shown, and Show when all of them are hidden. Each use SHALL be one undo step and SHALL take effect on the site when the lines are saved. New lines SHALL start shown.

#### Scenario: Several lines at once
- **WHEN** an admin selects five lines of which two are hidden and clicks Hide
- **THEN** all five are hidden, and the bar offers Show

#### Scenario: Undo
- **WHEN** an admin hides three selected lines and presses Ctrl+Z
- **THEN** the three lines are shown again

### Requirement: Hidden lines are kept
A hidden line SHALL stay stored and stay in the editor in its place, dimmed, labelled "Hidden" and editable like any other. It SHALL keep its identifier, speaker, round, time, rhyme tags, references, annotations and verse group.

#### Scenario: Hiding a line
- **WHEN** an admin hides the line "🎵 Music 🎵" and saves
- **THEN** reopening the editor shows that line in its place, labelled "Hidden"

#### Scenario: Showing it again
- **WHEN** an admin shows a hidden line and saves
- **THEN** the line is back on the site with its rhyme tags, references and annotations

#### Scenario: Collapsed speaker
- **WHEN** a collapsed row contains two hidden lines
- **THEN** the row says that two are hidden

## MODIFIED Requirements

### Requirement: Lyrics search follows saves
Saved lines that are not hidden SHALL become searchable in verse search immediately. A line saved as hidden SHALL stop being found immediately.

#### Scenario: New line searchable
- **WHEN** a line containing a new word is saved
- **THEN** verse search for that word finds the line

#### Scenario: Hidden line not found
- **WHEN** the only line containing a word is hidden and saved
- **THEN** verse search for that word finds nothing
