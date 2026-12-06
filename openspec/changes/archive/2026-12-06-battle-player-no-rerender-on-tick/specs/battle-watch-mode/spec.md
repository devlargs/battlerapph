## ADDED Requirements

### Requirement: Playback redraws only the lyrics
While the video plays in watch mode, only the lyrics that follow playback SHALL update as the position advances; the rest of the watch page SHALL NOT redraw on each position update.

#### Scenario: Video playing in synced view
- **WHEN** the video plays in synced view
- **THEN** the spoken line is highlighted as it advances and the surrounding watch page is not redrawn on each position update
