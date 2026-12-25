## ADDED Requirements

### Requirement: Navigation jumps land on their line
Clicking a round, an emcee under "Speaking" or a bar in the watch navigation SHALL seek the video to the first line of that part and at once scroll the lyrics so that line is centred, in synced and plain view, whether the video is playing, paused or buffering, and also within 2.5 seconds of a manual scroll. When the emcee filter hides that line, the lyrics SHALL scroll to the next line shown.

#### Scenario: Jumping to an emcee's verse
- **WHEN** a visitor in round 2 clicks "GL" under "Speaking" and GL's round 2 starts at 23:15
- **THEN** the lyrics are centred on GL's 23:15 line straight away, before the video has finished buffering

#### Scenario: Jumping in plain view
- **WHEN** a visitor in plain view clicks "R3"
- **THEN** the lyrics scroll to the first line of round 3

### Requirement: Jumps hold until the video arrives
After any jump, the highlight SHALL stay on the new position while the player still reports the old one. A jump made before the video has loaded SHALL be applied once it is ready.

#### Scenario: Player still reports the old position
- **WHEN** a visitor jumps from 16:11 to 23:15 and the player reports 16:11 for another second
- **THEN** the 23:15 line stays highlighted and the lyrics do not return to 16:11

#### Scenario: Jumping before the video has loaded
- **WHEN** a visitor clicks "R2" while the video is still loading
- **THEN** the lyrics scroll to round 2 and the video starts there once it is ready
