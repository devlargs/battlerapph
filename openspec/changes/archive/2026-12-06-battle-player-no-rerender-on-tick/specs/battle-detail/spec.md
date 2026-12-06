## ADDED Requirements

### Requirement: Playback does not redraw the page
While the battle video plays, the battle page SHALL NOT redraw because the playback position advanced; it SHALL redraw only on visitor actions or player state changes (ready, play, pause). Jumping to a transcript line SHALL still seek the video.

#### Scenario: Video playing
- **WHEN** the video plays for several seconds with no visitor action
- **THEN** the battle page is not redrawn as the position advances

#### Scenario: Jump to a line
- **WHEN** a visitor jumps to a transcript line
- **THEN** the video seeks to that line's time
