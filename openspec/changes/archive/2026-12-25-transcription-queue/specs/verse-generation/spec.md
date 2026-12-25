# Spec Delta

## REMOVED Requirements

### Requirement: Generating asks first and shows progress
**Reason**: One blocking run with a confirmation and a modal is replaced by a queue that runs in the background.
**Migration**: See "Generating does not block the console", "Transcription queue" and "Queue button and panel".

## ADDED Requirements

### Requirement: Generating does not block the console
Clicking "Generate Verse" SHALL start the transcription straight away, without a confirmation or a dialog. While a battle is being transcribed, every page and action of the console SHALL stay usable, and moving to another admin page SHALL NOT interrupt it.

#### Scenario: Start
- **WHEN** a superadmin clicks "Generate Verse" and nothing is being generated
- **THEN** that battle starts transcribing, its button reads "Generating" and no dialog opens

#### Scenario: Moving to another page
- **WHEN** a superadmin opens another admin page while a battle is being transcribed
- **THEN** the transcription continues and its lines are saved when it finishes

### Requirement: Transcription queue
While a battle is being generated or waiting, the action on other Empty battles SHALL read "Add to queue" and SHALL add the battle to the end of the queue. Battles SHALL be transcribed one at a time in the order they were added, each starting by itself when the one before it finishes or fails. A battle SHALL be in the queue at most once.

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
On macOS, the computer SHALL NOT go to sleep from inactivity while a battle is being transcribed, and SHALL be able to again once nothing is.

#### Scenario: Left alone
- **WHEN** a superadmin leaves a Mac untouched with battles in the queue
- **THEN** it does not idle-sleep before the queue is done

## MODIFIED Requirements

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
