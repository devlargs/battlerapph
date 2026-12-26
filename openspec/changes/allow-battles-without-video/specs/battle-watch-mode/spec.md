## MODIFIED Requirements

### Requirement: Missing content states
Watch mode SHALL say "No video yet" when the battle has no video, otherwise "No synced lyrics for watch mode yet." when it has no timed lyrics. Both SHALL link back to the battle.

#### Scenario: Battle without timed lyrics
- **WHEN** a visitor opens watch mode for a battle with a video but without timed lyrics
- **THEN** the "No synced lyrics" message is shown

#### Scenario: Battle without a video
- **WHEN** a visitor opens watch mode for a battle that has no video yet
- **THEN** "No video yet" is shown with a link back to the battle
