# battle-watch-mode Delta

## ADDED Requirements

### Requirement: Rhymes are marked as they are said
In synced view with rhyme highlights on, each rhyme highlight of the line being said SHALL fill with its colour from left to right, like a marker, in the order the rhymes come in the line, at a time estimated from the line's start and the next line's start. Highlights of lines already said SHALL stay filled and those of later lines SHALL keep the light highlight. Pausing SHALL stop further rhymes from filling, and seeking back SHALL clear the ones not said yet. With reduced motion set on the device, the fill SHALL appear without the sweep. Plain view SHALL keep the light highlight.

#### Scenario: Line being said
- **WHEN** playback is halfway through a line with a rhyme at its start and one at its end
- **THEN** the first is filled and the second is not yet

#### Scenario: Long pause after a line
- **WHEN** a short line is followed by 30 seconds of cheering
- **THEN** its rhymes are filled within the first seconds, not spread over the 30

#### Scenario: Paused
- **WHEN** the visitor pauses in the middle of a line
- **THEN** the rhymes after that point stay unfilled until playback goes on

#### Scenario: Seeking back
- **WHEN** the visitor jumps back to an earlier line
- **THEN** the highlights of the lines after it show the light highlight again
