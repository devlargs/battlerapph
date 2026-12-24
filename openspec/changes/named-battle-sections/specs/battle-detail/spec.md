## MODIFIED Requirements

### Requirement: Transcript
The page SHALL show the lyrics grouped by round and speaker, each line with its MM:SS time and its own link anchor. Clicking a line SHALL jump the video to it; opening the page with a line anchor SHALL jump there once the video is ready. Only rounds and the battle's emcees SHALL be headings. A named speaker who is not in the battle SHALL be labelled with their name, and speakers nobody has identified SHALL share the label "Host / others", with consecutive ones under one label; neither label is a heading. When a transcript carries only placeholder speakers, the ones with the most lines SHALL be taken as the emcees, whatever their number. Lines in a named section SHALL be headed Intro, Judging or Results instead of a round number, here and in the watch page's round buttons. Without lyrics the panel SHALL say "No transcript yet".

#### Scenario: Clicking a line
- **WHEN** a visitor clicks a transcript line
- **THEN** the video jumps to that line's time

#### Scenario: Shared line link
- **WHEN** a visitor opens a link ending in a line anchor
- **THEN** the video jumps to that line once ready

#### Scenario: Unidentified speakers
- **WHEN** a transcript has lines by three unidentified speakers in a row
- **THEN** they appear under one "Host / others" label, and no heading on the page reads "MC" and a number

#### Scenario: Emcee behind a low placeholder number
- **WHEN** a one-on-one transcript has 190 lines by one placeholder speaker, 186 by "SPEAKER 04" and at most 21 by any other
- **THEN** the first two are shown as the two emcees and the rest as "Host / others"

#### Scenario: Named host
- **WHEN** the host Anygma speaks between two verses
- **THEN** those lines are labelled "Anygma", and the label is not a heading

#### Scenario: Named sections
- **WHEN** a transcript has an introduction, three rounds, judging and results
- **THEN** its headings read Intro, Round 1, Round 2, Round 3, Judging and Results

### Requirement: Transcript facts
The facts panel SHALL show how many rounds and lines the transcript has and how many verse breakdowns and references are attached to it, not counting Intro, Judging and Results as rounds, or "No transcript yet" when the battle has no transcript.

#### Scenario: Transcribed battle
- **WHEN** a visitor opens a battle with a three-round transcript of 120 lines
- **THEN** the facts panel shows 3 rounds and 120 lines

#### Scenario: Untranscribed battle
- **WHEN** a visitor opens a battle with no transcript
- **THEN** the facts panel says "No transcript yet"

#### Scenario: Sections are not rounds
- **WHEN** a transcript has an introduction, three rounds and judging
- **THEN** the facts panel shows 3 rounds
