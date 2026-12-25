# verse-generation Specification

## Purpose

Lets a superadmin draft a new battle's verse lines from its YouTube audio with a local speech-to-text run, stored in the same line format as hand-made lines so they can be finished in the verse editor.

## Requirements

### Requirement: Who sees Generate Verse
The Verses list SHALL show a "Generate Verse" action on a battle only when the signed-in user's role is superadmin, the battle's status is Empty and the admin console is running locally in development. Admins, battles with lines, and the deployed production and staging consoles SHALL NOT show it.

#### Scenario: Superadmin on a new battle locally
- **WHEN** a superadmin opens the Verses list in the locally running console and a battle's status is Empty
- **THEN** that battle's row shows "Generate Verse"

#### Scenario: Admin role
- **WHEN** a user with role admin opens the same list locally
- **THEN** no row shows "Generate Verse"

#### Scenario: Battle already has lines
- **WHEN** a battle's status is In Progress or Published
- **THEN** its row does not show "Generate Verse"

#### Scenario: Deployed console
- **WHEN** a superadmin opens the Verses list on the production or staging console
- **THEN** no row shows "Generate Verse"

### Requirement: Generating asks first and shows progress
Clicking "Generate Verse" SHALL ask for confirmation, then show the current step (downloading audio, transcribing, saving) until it finishes or fails. Only one generation SHALL run at a time.

#### Scenario: Confirmed
- **WHEN** a superadmin clicks "Generate Verse" and confirms
- **THEN** a progress view shows the step in progress until the result

#### Scenario: Cancelled at confirmation
- **WHEN** a superadmin clicks "Generate Verse" and cancels
- **THEN** nothing is downloaded or saved

#### Scenario: Second click while running
- **WHEN** a generation is running and the superadmin clicks "Generate Verse" on another battle
- **THEN** no second generation starts

### Requirement: Audio source
Generation SHALL transcribe the audio of the battle's YouTube video, the same one the verse editor plays, so line times match the editor's player. A battle with no YouTube video SHALL fail with a message saying so, and nothing is saved.

#### Scenario: No video
- **WHEN** a superadmin generates a verse for a battle with no YouTube video
- **THEN** a message says the battle has no video and nothing is saved

### Requirement: Generated lines use the stored line format
Each generated line SHALL have a sequential id from 1, a unique uid of the form `vln_<uuid>`, a timestamp in seconds (to the hundredth) where the line starts in the video, no round, the speaker "Unassigned" and non-empty text. Lines SHALL be in time order and none SHALL be hidden.

#### Scenario: Line shape
- **WHEN** Whisper returns a segment starting at 12.34 s with text "ako ang hari"
- **THEN** the saved line has the next id, a `vln_` uid, timestamp 12.34, no round, speaker "Unassigned" and text "ako ang hari"

#### Scenario: Opened in the editor
- **WHEN** the superadmin opens the editor for a battle after generating
- **THEN** each line shows its time, speaker "Unassigned" and text, and clicking a line's time seeks the video there

### Requirement: Transcript text is cleaned
Line text SHALL have surrounding whitespace trimmed and inner runs of whitespace collapsed to one space. Bracketed or parenthesised noise tags (such as `[Music]`, `(applause)`) and music symbols SHALL be removed, and trailing periods SHALL be dropped. A segment left empty SHALL produce no line. A segment whose text repeats the one before it SHALL produce no line.

#### Scenario: Noise and punctuation
- **WHEN** a segment's text is "  [Music]  ikaw ay   talo. "
- **THEN** the line text is "ikaw ay talo"

#### Scenario: Noise-only segment
- **WHEN** a segment's text is "(applause)"
- **THEN** no line is made for it

#### Scenario: Repeated hallucination
- **WHEN** three segments in a row read "salamat po"
- **THEN** one line "salamat po" is made, at the first segment's time

### Requirement: Long segments split into bars
A segment longer than the bar length limit SHALL be split at word boundaries into several lines, each within the limit. Each line SHALL get its own start time, taken from Whisper's word timing or, if that is missing, spread evenly across the segment.

#### Scenario: Long segment
- **WHEN** one segment holds two bars' worth of words
- **THEN** it becomes two lines, the second with a later timestamp

### Requirement: Saving a generated verse
The generated lines SHALL be saved by the same all-or-nothing verse save and validation that the editor uses, based on the battle's verses version at the moment of clicking. Afterwards the battle SHALL be In Progress. If lines were saved for the battle in the meantime, the save SHALL be rejected with the "changed somewhere else" message and the existing lines SHALL stay unchanged.

#### Scenario: Success
- **WHEN** generation finishes for an Empty battle
- **THEN** its lines are saved, its status reads In Progress, and the Verses list shows it without a reload

#### Scenario: Lines added meanwhile
- **WHEN** another admin saves lines for the battle while it is being transcribed
- **THEN** the generated lines are not saved and the "changed somewhere else" message is shown

### Requirement: Failures save nothing
If the download, the transcription or the save fails, or Whisper returns no usable text, nothing SHALL be saved, the battle SHALL stay Empty, and a message SHALL name the failed step and its reason, including a missing tool or model on the machine.

#### Scenario: Whisper not set up
- **WHEN** the local machine has no whisper.cpp binary or model configured
- **THEN** a message says Whisper is not set up and the battle stays Empty

#### Scenario: Empty transcript
- **WHEN** Whisper returns only noise tags
- **THEN** a message says no speech was found and the battle stays Empty
