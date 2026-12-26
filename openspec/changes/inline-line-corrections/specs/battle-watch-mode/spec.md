## MODIFIED Requirements

### Requirement: Line actions on the line in reach
In synced and plain view, the "Annotate" and "Suggest correction" actions SHALL be shown on one line at a time: the line holding keyboard focus, else the line under the pointer, else the line whose annotations are open, else (synced view) the line now playing. Keyboard focus inside a line that is being edited SHALL NOT keep the actions from showing on another line under the pointer. Activating a line SHALL still seek the video. The page SHALL NOT repeat these actions or their icons on every line.

#### Scenario: Hovering a line
- **WHEN** a visitor points at a line in watch mode
- **THEN** "Annotate" and "Suggest correction" show on that line

#### Scenario: Keyboard access
- **WHEN** a keyboard user tabs to a line in watch mode and keeps tabbing
- **THEN** focus reaches that line's "Annotate" and "Suggest correction" before the next line

#### Scenario: Watch page weight
- **WHEN** the watch page of a 394-line battle has loaded its lyrics
- **THEN** it holds no more than a few icon graphics for line actions, whatever the number of lines
