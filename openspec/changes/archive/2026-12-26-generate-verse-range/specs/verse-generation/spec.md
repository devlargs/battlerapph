# Spec Delta

## ADDED Requirements

### Requirement: Whole video is transcribed
Generation SHALL cover the video's audio from start to end. A line that Whisper repeats SHALL NOT keep it from transcribing the speech after it. An audio download that misses a part SHALL count as a failed download.

#### Scenario: Long battle
- **WHEN** a 35-minute battle with speech until its end is generated
- **THEN** its lines run to the end of the video, not only to the point where Whisper first repeats itself

#### Scenario: Incomplete download
- **WHEN** a part of the audio cannot be downloaded
- **THEN** the battle is marked failed at the download and nothing is saved

### Requirement: Stretches without lines are reported
When a battle is finished, its entry in the queue SHALL name every stretch of 60 seconds or more of the video in which no line starts, including before the first and after the last line. The lines SHALL still be saved.

#### Scenario: Transcript stops early
- **WHEN** a 35:25 video yields lines only until 17:56
- **THEN** the entry shows the number of lines saved and says there are no lines from 17:56 to 35:25

#### Scenario: Nothing missing
- **WHEN** no stretch without lines reaches 60 seconds
- **THEN** the entry shows only the number of lines saved

### Requirement: Generate verse range in the editor
The verse editor SHALL show a "Generate verse range" button to superadmins when the console is running locally in development and the battle has a YouTube video, whatever the battle's status and number of lines. Admins and the deployed consoles SHALL NOT see it. It SHALL ask for a start time and an end time as `m:ss`, with the start filled in as the last line's time and an empty end meaning the end of the video. It SHALL refuse a time it cannot read and an end that is not after the start.

#### Scenario: Missing ending
- **WHEN** a superadmin opens the form on a battle whose last line is at 17:56
- **THEN** the start reads 17:56 and the end is empty, meaning the end of the video

#### Scenario: End before start
- **WHEN** the start is 20:00 and the end 18:00
- **THEN** the form says the end must be after the start and nothing starts

#### Scenario: Start after the video's end
- **WHEN** the start is later than the video's length
- **THEN** a message says so and no line is added

#### Scenario: Admin role or deployed console
- **WHEN** a user with role admin opens the editor, or anyone opens it on production or staging
- **THEN** the button is not shown

### Requirement: Range lines are added to the open transcript
The lines of a range SHALL follow the same line format, cleaning and splitting rules as a generated battle, with times counted from the start of the video. They SHALL be added to the lines in the editor, each after the last existing line that is not later than it to the second, as one edit that Undo takes back. Existing lines and unsaved edits SHALL be kept, and nothing SHALL be stored until the superadmin saves.

#### Scenario: Append the missing half
- **WHEN** a superadmin generates 17:56 to the end on a transcript that stops at 17:56
- **THEN** the new lines follow the last line with their times in the video, and Save stores the whole transcript

#### Scenario: Hole in the middle
- **WHEN** the range lies between two existing lines
- **THEN** the new lines are placed between them

#### Scenario: Unsaved edits
- **WHEN** a line was edited but not saved while the range was being transcribed
- **THEN** the edit is still there after the new lines are added

#### Scenario: Undo
- **WHEN** the superadmin clicks Undo after the lines were added
- **THEN** the added lines are gone and the others are as before

### Requirement: Range form and result are clear
The form SHALL say how many existing lines lie in the chosen range. Once the lines are added, a message SHALL say how many there are and name the stretches of 60 seconds or more of the range without a line.

#### Scenario: Range overlaps existing lines
- **WHEN** 12 existing lines have a time in the chosen range
- **THEN** the form says that 12 lines are already there and stay

#### Scenario: Lines added
- **WHEN** a range has yielded 400 lines
- **THEN** a message says 400 lines were added and have to be saved

### Requirement: A range runs in the background
The editor SHALL stay usable while a range is transcribed; its button SHALL show the step in progress and its elapsed time, and SHALL offer to stop it. A range SHALL wait for a transcription that is already running and SHALL come before the queue's next battle. Leaving the editor SHALL NOT stop it: its lines SHALL be added when that battle's editor is open again, unless the page was reloaded. If it fails, no line SHALL be added, and the form SHALL show the reason and keep the times.

#### Scenario: Queue is busy
- **WHEN** a range is started while a battle in the queue is being transcribed
- **THEN** it says it is waiting, starts when that battle is done, and the queue goes on afterwards

#### Scenario: Leaving the editor
- **WHEN** the superadmin opens another admin page and comes back after the range has finished
- **THEN** the new lines are added to the transcript

#### Scenario: Failure
- **WHEN** the download fails
- **THEN** the transcript is unchanged and the form shows the reason with the same start and end
