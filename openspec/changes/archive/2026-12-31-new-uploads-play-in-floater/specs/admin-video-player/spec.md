## MODIFIED Requirements

### Requirement: One floating video window
Every admin page that plays a YouTube video in a floating window (the Battles list, the Add multiple battles window, New Uploads and the verse editor) SHALL use the same window: a header with the title and a close or hide button, and the video below it in a 16:9 frame. The window SHALL be draggable by its header and SHALL dock to the nearer left or right edge when let go, staying inside the screen.

#### Scenario: Same window on the Battles list and the verse editor
- **WHEN** an admin plays a battle from the Battles list and later opens a verse editor with a video
- **THEN** both windows have the same header, buttons, border and behaviour

#### Scenario: Same window on New Uploads
- **WHEN** an admin plays an upload from New Uploads
- **THEN** it plays in the same window, at the remembered size, as videos played from the Battles list

#### Scenario: Dragging docks to an edge
- **WHEN** an admin drags the window by its header and lets go on the left half of the screen
- **THEN** the window docks to the left edge at the height it was let go, kept inside the screen
