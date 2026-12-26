# Spec Delta

## MODIFIED Requirements

### Requirement: Generate emcee details
The Emcees page SHALL offer a "Generate Details" action on each emcee to superadmins, only in a console running from the local dev server. It SHALL search the web for the emcee's first name, last name, short description, long description, and Facebook, Instagram, Spotify, Twitter/X and YouTube profiles, and SHALL save what it accepts without a further step. The action SHALL be disabled when none of those details is blank.

#### Scenario: Details found
- **WHEN** a superadmin on the local console clicks "Generate Details" on an emcee with only an alias, and a first name and an Instagram profile are found with enough confidence
- **THEN** both are saved, the row shows them, and the emcee's entry in the details queue names the details that were filled in

#### Scenario: Admin or hosted console
- **WHEN** the signed-in user is not a superadmin, or the console is a deployed build
- **THEN** the action is not shown, and a deployed build contains no code for it

#### Scenario: Nothing missing
- **WHEN** an emcee has every one of those details
- **THEN** the action is disabled and says why

### Requirement: Only confident generated details
A generated detail SHALL be saved only when its confidence is at least 95% and it names a web page as its source. A social link SHALL also be a profile address on that platform, not a post, video, search or share link. Every other detail SHALL stay blank.

#### Scenario: Low confidence
- **WHEN** a Facebook profile is found with 80% confidence and a first name with 97%
- **THEN** only the first name is saved

#### Scenario: Not a profile
- **WHEN** the YouTube result is a link to a video
- **THEN** the YouTube link stays blank

#### Scenario: Not enough results
- **WHEN** no detail reaches 95%
- **THEN** the emcee is not changed and its entry in the details queue says nothing certain enough was found

### Requirement: Generation progress and failures
Emcees SHALL be generated one at a time in the order they were added, and the action SHALL show whether an emcee is waiting or being generated, also after visiting another page of the console. A failure SHALL change nothing, SHALL be shown with its reason in the details queue, and SHALL not stop the emcees that are waiting.

#### Scenario: Several emcees
- **WHEN** a superadmin clicks the action on emcee A and then emcee B
- **THEN** A shows as "Generating" and B as "Queued", and B starts when A ends

#### Scenario: Claude is not available
- **WHEN** Claude Code is not installed or not signed in on the computer
- **THEN** the emcee is not changed and its entry says what is missing

## ADDED Requirements

### Requirement: Adding emcees to the details queue
While an emcee is being generated or waiting, the action on other emcees SHALL read "Add to queue" and SHALL add the emcee to the end of the queue. An emcee SHALL be in the queue at most once, and the action of one that is waiting or being generated SHALL open the details panel. Only one emcee SHALL be generated at a time, also with the console open in several tabs.

#### Scenario: Add to queue
- **WHEN** an emcee is being generated and the superadmin clicks "Add to queue" on two others
- **THEN** both show "Queued", and they are generated one after the other without another click

#### Scenario: Open from the row
- **WHEN** the superadmin clicks "Generating" or "Queued" on a row
- **THEN** the details panel opens

### Requirement: Details button and panel
While the details queue has emcees, every admin page of the local console SHALL show superadmins a floating button with how many are left. It SHALL open a panel, which does not block the page, listing each emcee with its state: the web search or page Claude is on and the elapsed time, its place in the queue, the details that were added, or why it failed. Deployed consoles and users who are not superadmins SHALL NOT see it.

#### Scenario: See what is happening
- **WHEN** a superadmin opens the panel while Claude reads a page on fliptop.com.ph for one emcee and two wait
- **THEN** the panel shows the first as reading fliptop.com.ph with the elapsed time, and the other two as waiting, in order

#### Scenario: Empty queue
- **WHEN** the details queue has no emcees
- **THEN** its floating button is not shown

### Requirement: Details and transcription queues side by side
The details queue and the transcription queue SHALL run independently. Their floating buttons SHALL NOT cover each other, and only one of the two panels SHALL be open at a time.

#### Scenario: Both queues in use
- **WHEN** a battle is being transcribed while an emcee is being generated
- **THEN** both floating buttons are visible and usable, and opening one panel closes the other

### Requirement: Managing the details queue
From the panel a superadmin SHALL be able to stop the emcee being generated, remove a waiting one, retry one failed emcee or all of them, open a finished emcee's form to review it, and clear the finished and failed entries. Stopping or removing SHALL save nothing for that emcee, and the queue SHALL go on with the next one. An emcee whose details are being saved SHALL NOT be stoppable.

#### Scenario: Stop the current emcee
- **WHEN** a superadmin stops the emcee being generated while another waits
- **THEN** the search ends, nothing is saved for the first, it leaves the queue and the next one starts

#### Scenario: Retry
- **WHEN** a superadmin retries a failed emcee
- **THEN** it goes to the end of the queue as waiting

#### Scenario: Review
- **WHEN** a superadmin clicks "Review" on a finished emcee from any page
- **THEN** the Emcees page opens with that emcee's Update form, showing the saved details

### Requirement: Interrupted details queue resumes
The details queue SHALL survive a page reload and closing the tab: when the console is open again, the waiting emcees continue and an interrupted one starts over. While the local search service is unreachable or busy, the emcee SHALL wait and be tried again by itself instead of failing.

#### Scenario: Reload
- **WHEN** the page is reloaded while one emcee is being generated and two wait
- **THEN** the three are still in the queue and the first starts over by itself

#### Scenario: Dev server restarts
- **WHEN** the dev server stops during a search and comes back
- **THEN** no emcee is marked failed and the queue goes on from the interrupted one
