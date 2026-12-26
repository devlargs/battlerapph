# verse-generation Specification

## Purpose

Lets a superadmin draft a new battle's verse lines from its YouTube audio with a local speech-to-text run, stored in the same line format as hand-made lines so they can be finished in the verse editor.

## Requirements

### Requirement: Who sees Generate Verse
The Verses list SHALL show a "Generate Verse" action on a battle only when the signed-in user's role is superadmin, the battle's status is Empty and the admin console is running locally in development. Admins, battles with lines, and the deployed production and staging consoles SHALL NOT show it. On a battle with no YouTube video the action SHALL be disabled, also when it reads "Add to queue", and its hover text SHALL say the battle has no video yet.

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

#### Scenario: Battle without a video
- **WHEN** a superadmin opens the list locally and an Empty battle has no YouTube video
- **THEN** its "Generate Verse" button is disabled, its hover text says there is no YouTube video yet, and clicking it queues nothing

#### Scenario: Video added later
- **WHEN** a YouTube video is added to that battle
- **THEN** its "Generate Verse" button can be clicked

### Requirement: Audio source
Generation SHALL transcribe the audio of the battle's YouTube video, the same one the verse editor plays, so line times match the editor's player. A battle that has no YouTube video when its transcription starts SHALL fail with a message saying so, and nothing is saved.

#### Scenario: No video
- **WHEN** a queued battle's YouTube video was removed before its transcription starts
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
The generated lines SHALL be saved by the same all-or-nothing verse save and validation that the editor uses, based on the battle's verses version at the moment its transcription starts. Afterwards the battle SHALL be In Progress. If lines were saved for the battle in the meantime, the save SHALL be rejected with the "changed somewhere else" message and the existing lines SHALL stay unchanged.

#### Scenario: Success
- **WHEN** generation finishes for an Empty battle
- **THEN** its lines are saved, its status reads In Progress, and the Verses list shows it without a reload

#### Scenario: Lines added meanwhile
- **WHEN** another admin saves lines for the battle while it is being transcribed
- **THEN** the generated lines are not saved and the "changed somewhere else" message is shown

#### Scenario: Lines added while waiting
- **WHEN** a battle got lines while it was waiting in the queue
- **THEN** it is marked failed as already having lines, without downloading anything

### Requirement: Failures save nothing
If the download, the transcription or the save fails, or Whisper returns no usable text, nothing SHALL be saved, the battle SHALL stay Empty, and a message SHALL name the failed step and its reason, including a missing tool or model on the machine. A download refused by a YouTube block SHALL pause the queue instead of counting as a failure of the battle.

#### Scenario: Whisper not set up
- **WHEN** the local machine has no whisper.cpp binary or model configured
- **THEN** a message says Whisper is not set up and the battle stays Empty

#### Scenario: Empty transcript
- **WHEN** Whisper returns only noise tags
- **THEN** a message says no speech was found and the battle stays Empty

### Requirement: Generating does not block the console
Clicking "Generate Verse" SHALL start the transcription straight away, without a confirmation or a dialog. While a battle is being transcribed, every page and action of the console SHALL stay usable, and moving to another admin page SHALL NOT interrupt it.

#### Scenario: Start
- **WHEN** a superadmin clicks "Generate Verse" and nothing is being generated
- **THEN** that battle starts transcribing, its button reads "Generating" and no dialog opens

#### Scenario: Moving to another page
- **WHEN** a superadmin opens another admin page while a battle is being transcribed
- **THEN** the transcription continues and its lines are saved when it finishes

### Requirement: Transcription queue
While a battle is being generated or waiting, the action on other Empty battles SHALL read "Add to queue" and SHALL add the battle to the end of the queue. Battles SHALL be transcribed one at a time in the order they were added, each starting by itself when the one before it finishes or fails, unless the queue is paused. A battle SHALL be in the queue at most once.

#### Scenario: Add to queue
- **WHEN** a battle is being generated and the superadmin clicks "Add to queue" on two others
- **THEN** both show "Queued", and they are transcribed one after the other without another click

#### Scenario: One at a time
- **WHEN** the queue holds several battles, also with the console open in several tabs
- **THEN** only one of them is being transcribed

#### Scenario: One battle fails
- **WHEN** a battle in the queue fails
- **THEN** it is marked failed with its reason and the next battle starts

### Requirement: Queue button and panel
While the queue has battles, every admin page SHALL show a floating button with how many are left. It SHALL open a panel, which does not block the page, listing each battle with its state: the step in progress and its elapsed time, waiting, the number of lines saved, or the failed step and its reason. The deployed consoles and users who are not superadmins SHALL NOT see it.

#### Scenario: Check the queue
- **WHEN** a superadmin clicks the floating button while one battle is transcribing and two wait
- **THEN** the panel shows the first with its step and elapsed time and the other two as waiting, in order

#### Scenario: Empty queue
- **WHEN** the queue has no battles
- **THEN** the floating button is not shown

### Requirement: Managing the queue
From the panel a superadmin SHALL be able to stop the battle being transcribed, remove a waiting battle, retry one failed battle or all of them, open a finished battle's editor, and clear the finished and failed entries. Stopping or removing SHALL save nothing for that battle, and the queue SHALL go on with the next one. A battle whose lines are being saved SHALL NOT be stoppable.

#### Scenario: Stop the current battle
- **WHEN** a superadmin stops the battle being transcribed while another waits
- **THEN** nothing is saved for the first, it leaves the queue and the next one starts

#### Scenario: Retry
- **WHEN** a superadmin retries a failed battle
- **THEN** it goes to the end of the queue as waiting

### Requirement: Interrupted queue resumes
The queue SHALL survive a page reload and closing the tab: when the console is open again, the waiting battles continue and a battle that was interrupted starts over. While the local transcription service is unreachable or still busy, the battle SHALL wait and be tried again by itself instead of failing.

#### Scenario: Reload
- **WHEN** the page is reloaded while one battle is being transcribed and two wait
- **THEN** the three are still in the queue and the first starts over by itself

#### Scenario: Dev server restarts
- **WHEN** the dev server stops during a transcription and comes back
- **THEN** no battle is marked failed and the queue goes on from the interrupted battle

### Requirement: Computer stays awake
On macOS, the computer SHALL NOT go to sleep from inactivity while a battle is being transcribed or while the queue waits out a YouTube block. It SHALL be able to again once nothing is being transcribed, at the latest 65 minutes after the last refused download.

#### Scenario: Left alone
- **WHEN** a superadmin leaves a Mac untouched with battles in the queue
- **THEN** it does not idle-sleep before the queue is done, also when YouTube blocks downloads in between

### Requirement: YouTube block pauses the queue
When YouTube refuses a download because it takes the requests for a bot's or because there were too many of them, the queue SHALL pause: the battle SHALL go back to waiting in its place, no battle SHALL be marked failed for it, and no other download SHALL start during the pause. A refusal that concerns only that video SHALL fail that battle and SHALL NOT pause the queue.

#### Scenario: Blocked in the middle of a queue
- **WHEN** YouTube asks to confirm "you're not a bot" while 15 battles are left
- **THEN** all 15 are waiting in the same order, none is failed, and no download is tried for 15 minutes

#### Scenario: Private, removed or age-restricted video
- **WHEN** YouTube refuses one video because it is private, removed or needs a sign-in to confirm the viewer's age
- **THEN** that battle is marked failed with the reason and the next one starts

### Requirement: Paused queue resumes by itself
The queue SHALL try again by itself after 15 minutes, then after 30 minutes, then every 60 minutes while the block lasts, starting again from 15 minutes once a download has succeeded. A pause SHALL survive a page reload and SHALL end when no battle is waiting any more.

#### Scenario: Block has passed
- **WHEN** the pause is over and the download succeeds
- **THEN** the queue goes on battle by battle without a click

#### Scenario: Still blocked
- **WHEN** the first try after the pause is refused in the same way
- **THEN** the queue pauses again, for 30 minutes

#### Scenario: Reload during a pause
- **WHEN** the page is reloaded during a pause
- **THEN** the queue is still paused until the same time

#### Scenario: Waiting battles removed
- **WHEN** every waiting battle is removed during a pause and another is added afterwards
- **THEN** that battle starts straight away

### Requirement: Paused queue is shown
While the queue is paused, the floating button SHALL say so together with how many battles are left, and the panel SHALL say in plain words that YouTube is refusing downloads for now and when the queue tries again. The panel SHALL offer "Try now", which ends the pause at once. Battles SHALL stay addable and removable during a pause, which does not end it while others wait.

#### Scenario: Look at a paused queue
- **WHEN** a superadmin opens the panel during a pause with 15 battles left
- **THEN** the button reads "Paused · 15 left" and the panel shows the reason, the time of the next try and "Try now", without yt-dlp's command-line advice

#### Scenario: Try now
- **WHEN** the superadmin clicks "Try now"
- **THEN** the first waiting battle starts straight away
