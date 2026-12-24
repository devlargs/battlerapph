## MODIFIED Requirements

### Requirement: Verse results show the battle, not the speaker label
A verse result SHALL show the battle it was spat in, its timestamp and the line text with the query highlighted. When the line's speaker is mapped to an emcee of the battle, the result SHALL also show that emcee's alias. It SHALL NOT show a raw transcript speaker label (such as "Speaker 03").

#### Scenario: Mapped speaker
- **WHEN** a verse result comes from a line whose speaker is mapped to the emcee Loonie
- **THEN** the result shows "Loonie" with the battle name and timestamp

#### Scenario: Unmapped speaker label
- **WHEN** a verse result comes from a line whose speaker is `SPEAKER_03` with no mapping
- **THEN** the result shows the battle name and timestamp and no speaker
