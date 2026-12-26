## MODIFIED Requirements

### Requirement: Video
The page SHALL embed the battle's YouTube video without autoplay, starting at `t` when given, or say "No video yet" and that the battle has not been released on YouTube when there is none.

#### Scenario: Shared timestamp
- **WHEN** a visitor opens the battle with `?t=90`
- **THEN** the video starts at 1:30

#### Scenario: Battle without a video
- **WHEN** a visitor opens a decided battle that has no video yet
- **THEN** the page says "No video yet" in place of the player, and shows the emcees and the decision as usual
