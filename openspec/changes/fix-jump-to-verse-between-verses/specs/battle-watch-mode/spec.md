# battle-watch-mode

## ADDED Requirements

### Requirement: Skip a long break to the next verse
When the next line starts 15 seconds or more after the line being said and that line is in view, the "Jump to verse" button SHALL be shown with the next line's time while the video plays, from 8 seconds after the current line's time until 3 seconds before the next line. Pressing it SHALL move the video to the next line and centre it.

#### Scenario: Break between two lines
- **WHEN** a line is at 1:01, the next one is at 1:49 and the video plays at 1:15 with the 1:01 line in view
- **THEN** "Jump to verse 1:49" is shown, and pressing it plays the video from 1:49 with that line centred

#### Scenario: Line just said
- **WHEN** the same video plays at 1:04
- **THEN** the button is not shown

#### Scenario: Next line about to start
- **WHEN** the same video plays at 1:47
- **THEN** the button is not shown

#### Scenario: After the last line
- **WHEN** the video plays on after the last line and that line is in view
- **THEN** the button is not shown

### Requirement: Line a skipped break leads to
The line a break is skipped to SHALL NOT be a round marker and, with an emcee filter on, SHALL be one of the chosen emcee.

#### Scenario: Round change during a break
- **WHEN** a line at 2:03 is followed by a "Round 2" marker at 2:20 and a line at 2:40, and the video plays at 2:15
- **THEN** "Jump to verse 2:40" is shown

### Requirement: Going back comes before skipping a break
While the line being said is out of view during a long break, the "Jump to verse" button SHALL go back to that line, without moving the video, instead of skipping the break.

#### Scenario: Scrolled away during a break
- **WHEN** a line is at 1:01, the next one is at 1:49, the video plays at 1:15 and the 1:01 line is out of view
- **THEN** "Jump to verse 1:01" is shown, and pressing it centres that line without moving the video

## MODIFIED Requirements

### Requirement: Jump back to the verse being said
While the video plays and the line being said is outside the visible lyrics, in synced or plain view, a "Jump to verse" button with that line's time SHALL float over the bottom of the lyrics. Pressing it SHALL centre that line at once and SHALL NOT move the video. The button SHALL NOT be shown while the video is paused, nor while the line is in view, except to skip the intro or a long break.

#### Scenario: Scrolled away during playback
- **WHEN** the video plays at 2:45 and a visitor scrolls the lyrics until the 2:45 line is out of view
- **THEN** "Jump to verse 2:45" is shown, and pressing it centres the 2:45 line while the video plays on

#### Scenario: Plain view
- **WHEN** a visitor in plain view plays the video and the line being said is further down
- **THEN** the button is shown and pressing it scrolls to that line

#### Scenario: Line in view
- **WHEN** the video plays, the line being said is visible and the next line is 3 seconds after it
- **THEN** the button is not shown

#### Scenario: Paused video
- **WHEN** the video is paused and the visitor scrolls away
- **THEN** the button is not shown
