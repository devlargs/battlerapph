## ADDED Requirements

### Requirement: Line button plays and pauses
For battles with a video, each line's play button in the editor SHALL be a play/pause toggle. The button of the line being said SHALL pause the video; the button of the line it is paused on SHALL resume from where it stopped, or play from the line's time when the video was moved or ended since. The button of every other line SHALL play from that line's time.

#### Scenario: Pausing
- **WHEN** the video is playing the 14:10 line and the admin clicks that line's button
- **THEN** the video pauses and the button shows a play icon

#### Scenario: Resuming
- **WHEN** the video was paused at 14:12 on the 14:10 line and the admin clicks that line's button
- **THEN** the video goes on from 14:12 and the button shows a pause icon

#### Scenario: Another line
- **WHEN** the 14:10 line is playing or paused and the admin clicks the button of the 15:02 line
- **THEN** the video plays from 15:02

#### Scenario: Time changed while paused
- **WHEN** the admin changes the time of the paused line and clicks its button
- **THEN** the video plays from the new time

### Requirement: Line button shows the playback
The button of the line being said SHALL show a pause icon while the video plays and a play icon otherwise, however the video was started or paused. Lines with the same time SHALL show the same state. The button's tooltip and accessible label SHALL name what a click does.

#### Scenario: Next line starts
- **WHEN** the video goes from one line to the next
- **THEN** the pause icon moves to the next line and the earlier line shows a play icon

#### Scenario: Paused in the player
- **WHEN** the admin pauses the video in the player itself
- **THEN** the line's button shows a play icon
