# verse-generation Specification

## Purpose

Lets a superadmin draft a new battle's verse lines from its YouTube audio with a local speech-to-text run, stored in the same line format as hand-made lines so they can be finished in the verse editor.

## Requirements

### Requirement: Who sees Generate Verse
The Battles list SHALL show a "Generate Verse" action on a battle only when the signed-in user's role is superadmin, the battle's status is Empty and the admin console is running locally in development. Admins, battles with lines, and the deployed production and staging consoles SHALL NOT show it. On a battle with no YouTube video the action SHALL be disabled, also when it reads "Add to queue", and its hover text SHALL say the battle has no video yet.

#### Scenario: Superadmin on a new battle locally
- **WHEN** a superadmin opens the Battles list in the locally running console and a battle's status is Empty
- **THEN** that battle's row shows "Generate Verse"

#### Scenario: Admin role
- **WHEN** a user with role admin opens the same list locally
- **THEN** no row shows "Generate Verse"

#### Scenario: Battle already has lines
- **WHEN** a battle's status is In Progress or Published
- **THEN** its row does not show "Generate Verse"

#### Scenario: Deployed console
- **WHEN** a superadmin opens the Battles list on the production or staging console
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
- **THEN** its lines are saved, its status reads In Progress, and the Battles list shows it without a reload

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
On macOS, the computer SHALL NOT go to sleep from inactivity while a battle is being transcribed, between two battles of the queue, or while the queue waits out a YouTube block. The display MAY turn off or show a screensaver, which SHALL NOT stop the queue. The computer SHALL be able to sleep again once nothing is being transcribed: 2 minutes after the last transcription, or at the latest 65 minutes after the last refused download.

#### Scenario: Left alone
- **WHEN** a superadmin leaves a Mac untouched with battles in the queue
- **THEN** it does not idle-sleep before the queue is done, also when YouTube blocks downloads in between

#### Scenario: Display off between two battles
- **WHEN** a battle finishes while the display is off and another one is waiting
- **THEN** the computer stays awake and the next battle starts

#### Scenario: Queue is done
- **WHEN** the last battle finished 2 minutes ago and nothing else was started
- **THEN** the computer can idle-sleep again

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

### Requirement: Range lines replace the lines in the range
The lines of a range SHALL follow the same line format, cleaning and splitting rules as a generated battle, with times counted from the start of the video. They SHALL replace every line in the editor, hidden or not, whose time is at or after the start and before the end, as one edit that Undo takes back. Lines outside the range and their unsaved edits SHALL be kept, and nothing SHALL be stored until the lines are saved, by the Save button or by the automatic save after a line edit.

#### Scenario: Redo a part
- **WHEN** a superadmin generates 10:00 to 12:00 on a transcript with 40 lines in that range
- **THEN** those 40 lines are gone, the new lines are in their place, and the lines before 10:00 and from 12:00 on are as before

#### Scenario: Append the missing half
- **WHEN** a superadmin generates 17:56 to the end on a transcript whose last line is at 17:56
- **THEN** the new lines replace that last line and follow the lines before it with their times in the video, and Save stores the whole transcript

#### Scenario: Hole in the middle
- **WHEN** the range lies between two existing lines
- **THEN** the new lines are placed between them and no line is replaced

#### Scenario: Unsaved edits
- **WHEN** a line outside the range was edited but not saved while the range was being transcribed
- **THEN** the edit is still there after the new lines are added

#### Scenario: Undo
- **WHEN** the superadmin clicks Undo after the lines were replaced
- **THEN** the new lines are gone and the replaced lines are back with their rhyme tags, references and verse groups

### Requirement: Range form and result are clear
The form SHALL say how many existing lines lie in the chosen range and that they will be replaced. Once the new lines are in, a message SHALL say how many there are and how many lines they replaced, and name the stretches of 60 seconds or more of the range without a line.

#### Scenario: Range overlaps existing lines
- **WHEN** 12 existing lines have a time in the chosen range
- **THEN** the form says that 12 lines will be replaced

#### Scenario: Lines added
- **WHEN** a range has yielded 400 lines and replaced 240
- **THEN** a message says 400 lines were added, 240 were replaced, and they have to be saved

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

### Requirement: Replaced lines leave nothing behind
Rhyme tags and references of a replaced line SHALL be removed with it. A verse group that loses its first or last lines to a range SHALL cover its remaining lines, and one whose lines were all replaced SHALL be removed.

#### Scenario: Group inside the range
- **WHEN** every line of a verse group is replaced
- **THEN** the group is gone and the transcript can be saved

#### Scenario: Group partly in the range
- **WHEN** the last 3 of a verse group's 8 lines are replaced
- **THEN** the group covers its first 5 lines

### Requirement: No result replaces nothing
A range that fails, is stopped or has no speech SHALL leave the transcript unchanged.

#### Scenario: No speech in the range
- **WHEN** no speech is found in a range that has 12 lines
- **THEN** the form says so and the 12 lines are still there

### Requirement: Misheard emcee names are corrected
In generated lines, a word or a few words in a row that sound like the name of one of the battle's emcees but are spelled differently SHALL be replaced by that name. Text that already has the name's letters SHALL stay as it is, and names of emcees who are not in the battle SHALL NOT be used. Lines that existed before SHALL NOT be changed.

#### Scenario: Name heard as two words
- **WHEN** a generated line of a battle with Onaks reads "O Nax, kampiyon ba to?"
- **THEN** the line text is "Onaks, kampiyon ba to?"

#### Scenario: Ordinary word
- **WHEN** a generated line has an ordinary word that differs from an emcee's name only in its capital letter
- **THEN** the word stays as it is

#### Scenario: Emcee of another battle
- **WHEN** a line has words that sound like an emcee who is not in this battle
- **THEN** the words stay as they are
