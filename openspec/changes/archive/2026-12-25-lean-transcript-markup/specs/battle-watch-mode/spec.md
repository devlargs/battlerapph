## ADDED Requirements

### Requirement: Line actions on the line in reach
In synced and plain view, the "Annotate" and "Suggest correction" actions SHALL be shown on one line at a time: the line holding keyboard focus, else the line under the pointer, else the line whose annotations or correction form is open, else (synced view) the line now playing. Activating a line SHALL still seek the video. The server-rendered HTML SHALL NOT repeat these actions or their icons on every line.

#### Scenario: Hovering a line
- **WHEN** a visitor points at a line in watch mode
- **THEN** "Annotate" and "Suggest correction" show on that line

#### Scenario: Keyboard access
- **WHEN** a keyboard user tabs to a line in watch mode and keeps tabbing
- **THEN** focus reaches that line's "Annotate" and "Suggest correction" before the next line

#### Scenario: Watch page weight
- **WHEN** the uncompressed HTML of the watch page of a 394-line battle is fetched
- **THEN** it contains no more than a few icon graphics for line actions and is under half its earlier 1.21 MB
