## ADDED Requirements

### Requirement: Jump back to the verse being said
While the video plays and the line being said is outside the visible lyrics, in synced or plain view, a "Jump to verse" button with that line's time SHALL float over the bottom of the lyrics. Pressing it SHALL centre that line at once and SHALL NOT move the video. The button SHALL NOT be shown while the video is paused or the line is in view.

#### Scenario: Scrolled away during playback
- **WHEN** the video plays at 2:45 and a visitor scrolls the lyrics until the 2:45 line is out of view
- **THEN** "Jump to verse 2:45" is shown, and pressing it centres the 2:45 line while the video plays on

#### Scenario: Plain view
- **WHEN** a visitor in plain view plays the video and the line being said is further down
- **THEN** the button is shown and pressing it scrolls to that line

#### Scenario: Line in view
- **WHEN** the video plays and the line being said is visible
- **THEN** the button is not shown

#### Scenario: Paused video
- **WHEN** the video is paused and the visitor scrolls away
- **THEN** the button is not shown

### Requirement: Skip the intro to the first verse
While the video plays before the first line's time, the "Jump to verse" button SHALL be shown with the time of the first line, and pressing it SHALL move the video there and centre that line. With an emcee filter on, the first line SHALL be the first one of the chosen emcee.

#### Scenario: Video still in its intro
- **WHEN** the first line is at 2:38 and the video plays at 0:10
- **THEN** "Jump to verse 2:38" is shown, and pressing it plays the video from 2:38 with that line centred
