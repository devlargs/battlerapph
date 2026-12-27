## MODIFIED Requirements

### Requirement: Line actions on the line in reach
In synced and plain view, the "Annotate" and "Suggest correction" actions SHALL be shown on one line at a time: the line holding keyboard focus or the line under the pointer, whichever the visitor used last, else the line whose annotations are open, else (synced view) the line now playing. Keyboard focus inside a line that is being edited SHALL NOT keep the actions from showing on another line under the pointer. Activating a line SHALL still seek the video. The page SHALL NOT repeat these actions or their icons on every line.

#### Scenario: Hovering a line
- **WHEN** a visitor points at a line in watch mode
- **THEN** "Annotate" and "Suggest correction" show on that line

#### Scenario: Pointing at the next line after sending a correction
- **WHEN** a visitor sends a correction with Enter and then moves the pointer to another line
- **THEN** "Annotate" and "Suggest correction" show on the line under the pointer

#### Scenario: Keyboard access
- **WHEN** a keyboard user tabs to a line in watch mode and keeps tabbing
- **THEN** focus reaches that line's "Annotate" and "Suggest correction" before the next line

#### Scenario: Watch page weight
- **WHEN** the watch page of a 394-line battle has loaded its lyrics
- **THEN** it holds no more than a few icon graphics for line actions, whatever the number of lines
