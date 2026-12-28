# battle-watch-mode Specification Delta

## ADDED Requirements

### Requirement: Highlight only while a line is being said
A line SHALL count as being spoken from its own time until the next line's time, and the last line until the video ends. Before the first line's time no line, speaker name or verse group SHALL be highlighted, no round or emcee SHALL be marked as current in the navigation, and the lyrics SHALL NOT scroll by themselves.

#### Scenario: Video still in its intro
- **WHEN** the first line is at 4:33 and the video is at 0:01
- **THEN** no line is highlighted, and neither "R1" nor an emcee under "Speaking" is marked as current

#### Scenario: Reaching the first line
- **WHEN** the video reaches 4:33
- **THEN** the 4:33 line is highlighted, and stays so until the next line's time

#### Scenario: Going back to the intro
- **WHEN** a visitor moves the video from 10:00 back to 1:00 and the first line is at 4:33
- **THEN** no line is highlighted
