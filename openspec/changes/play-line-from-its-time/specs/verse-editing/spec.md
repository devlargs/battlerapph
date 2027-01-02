# Spec Delta

## MODIFIED Requirements

### Requirement: Line button plays and pauses
For battles with a video, each line's play button in the editor SHALL be a play/pause toggle. The button of the line being said SHALL pause the video. Every other play button, including the one of the line the video is paused on, SHALL play from that line's time.

#### Scenario: Pausing
- **WHEN** the video is playing the 14:10 line and the admin clicks that line's button
- **THEN** the video pauses and the button shows a play icon

#### Scenario: Playing the paused line
- **WHEN** the video was paused at 14:12 on the 14:10 line and the admin clicks that line's button
- **THEN** the video plays from 14:10 and the button shows a pause icon

#### Scenario: Another line
- **WHEN** the 14:10 line is playing or paused and the admin clicks the button of the 15:02 line
- **THEN** the video plays from 15:02

#### Scenario: Time changed while paused
- **WHEN** the admin changes the time of the paused line and clicks its button
- **THEN** the video plays from the new time
