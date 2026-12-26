# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Failures save nothing
If the download, the transcription or the save fails, or Whisper returns no usable text, nothing SHALL be saved, the battle SHALL stay Empty, and a message SHALL name the failed step and its reason, including a missing tool or model on the machine. A download refused by a YouTube block SHALL pause the queue instead of counting as a failure of the battle.

#### Scenario: Whisper not set up
- **WHEN** the local machine has no whisper.cpp binary or model configured
- **THEN** a message says Whisper is not set up and the battle stays Empty

#### Scenario: Empty transcript
- **WHEN** Whisper returns only noise tags
- **THEN** a message says no speech was found and the battle stays Empty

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

### Requirement: Computer stays awake
On macOS, the computer SHALL NOT go to sleep from inactivity while a battle is being transcribed or while the queue waits out a YouTube block. It SHALL be able to again once nothing is being transcribed, at the latest 65 minutes after the last refused download.

#### Scenario: Left alone
- **WHEN** a superadmin leaves a Mac untouched with battles in the queue
- **THEN** it does not idle-sleep before the queue is done, also when YouTube blocks downloads in between
