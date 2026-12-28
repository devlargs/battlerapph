# lyric-corrections Specification

## Purpose

Lets listeners suggest a fix to a single lyric line from a battle transcript on the website, so admins can review it and apply it to the archive.

## Requirements

### Requirement: Correction control on every line
In watch mode and in the battle page transcript, every lyric line SHALL offer a "Suggest correction" control, except a line that is being edited. On a line that has a correction of the user's waiting for review, the control SHALL be named for editing that correction instead. The control SHALL appear on the line under the pointer, on the line holding keyboard focus, and on the line the visitor last tapped or selected; it SHALL be reachable from the keyboard by tabbing from a line's timestamp link (battle page) or line button (watch mode). It SHALL turn that line's text into an editable field in place, holding the current text with the cursor at its end, without opening a dialog, moving to another place in the lyrics or seeking the video. The line's timestamp SHALL stay visible. One line SHALL be editable at a time.

#### Scenario: Opening the form in watch mode
- **WHEN** a visitor activates "Suggest correction" on the line at 1:05 in watch mode, in synced or plain view
- **THEN** the text of that line becomes an editable field with the current text, and no dialog opens

#### Scenario: Opening the form on the battle page
- **WHEN** a visitor activates "Suggest correction" on a line of the battle page transcript
- **THEN** that line becomes editable in the same way, without seeking the video

#### Scenario: Suggesting a correction from the keyboard
- **WHEN** a keyboard user tabs to the timestamp of the line at 1:05 on the battle page and presses Tab again
- **THEN** focus lands on "Suggest correction" for the line at 1:05, and Enter makes that line editable

#### Scenario: Suggesting a correction on a touch screen
- **WHEN** a visitor on a phone taps the line at 1:05
- **THEN** "Suggest correction" shows on that line and can be tapped

#### Scenario: Line already waiting for review
- **WHEN** a user points at a line that shows their "Pending review"
- **THEN** "Suggest correction" is not offered on it, and the pencil edits the waiting correction instead

### Requirement: Signed-out visitors can draft but not send
A signed-out visitor SHALL be able to edit a line. The submit button, and Enter, SHALL open the sign-in dialog instead of sending, and the button SHALL read "Sign in to submit". The draft SHALL stay in the line while they sign in, and once they are signed in the button SHALL read "Submit correction".

#### Scenario: Signed-out submit
- **WHEN** a signed-out visitor edits a line and presses "Sign in to submit"
- **THEN** the sign-in dialog opens, nothing is sent and the draft is still in the line

#### Scenario: Signing in from the form
- **WHEN** that visitor signs in and returns to the line
- **THEN** the button reads "Submit correction" and their draft is unchanged

### Requirement: Sending a correction
"Submit correction" SHALL be disabled while the suggestion is empty or matches the current line once surrounding spaces are trimmed. A suggestion SHALL be at most 1,000 characters. Pressing "Submit correction" or Enter SHALL return the line to normal at once and send the correction in the background, so the visitor can edit another line without waiting. From that moment the line SHALL show the sent text with "Pending review" to that user, without waiting for the server. No loading indicator SHALL be shown for the send.

#### Scenario: Unchanged suggestion
- **WHEN** the suggestion equals the current line
- **THEN** "Submit correction" is disabled

#### Scenario: Form closes at once
- **WHEN** a signed-in user presses "Submit correction" or Enter on a changed line
- **THEN** before the server answers, the field closes and the line shows the current text and the sent text with "Pending review", and no loading indicator

#### Scenario: Successful send
- **WHEN** the server accepts that correction
- **THEN** the line keeps showing the sent text with "Pending review" and nothing else changes

#### Scenario: Correcting the next line while one is being sent
- **WHEN** a user submits a correction for the line at 1:05 and, before the server answers, activates "Suggest correction" on the line at 1:09
- **THEN** the line at 1:09 becomes editable while the line at 1:05 shows "Pending review"

### Requirement: Failed sends keep the draft
When sending fails, the reason SHALL be shown as a message, the line SHALL show the unsent text with "Not sent" in place of "Pending review", and the draft SHALL be kept for the rest of the visit: editing that line again SHALL show the draft and the reason. Too many messages: "Too many messages. Please try again later.". Line changed: "This line was updated since you opened it. Reload the page to see the new version.". Anything else: "Could not send your correction. Check your connection and try again.". When the user already has a correction waiting for that line, the message SHALL be "You already sent a correction for this line. It is waiting for review." and the line SHALL show the text already waiting with "Pending review" instead of "Not sent". Sending the kept draft again and succeeding SHALL replace "Not sent" with "Pending review".

#### Scenario: Over the hourly limit
- **WHEN** a user who sent 100 feedback items in the last hour sends a correction
- **THEN** "Too many messages. Please try again later." is shown and the line shows "Not sent"

#### Scenario: Line already corrected
- **WHEN** an admin changed the line after the visitor opened the page, and the visitor sends a correction
- **THEN** the "This line was updated" message is shown and the line shows "Not sent"

#### Scenario: Reopening a failed correction
- **WHEN** a correction failed to send and the user activates "Suggest correction" on that line again
- **THEN** the field holds the draft they sent and shows the reason

#### Scenario: Already pending
- **WHEN** a user sends a correction for a line they already have a correction waiting on
- **THEN** the "You already sent a correction" message is shown and the line shows the text already waiting with "Pending review"

### Requirement: Captcha failure keeps the draft
When the reCAPTCHA check refuses a correction, "Captcha check failed. Please try again." SHALL be shown, the line SHALL show "Not sent", and the draft SHALL be kept for that line.

#### Scenario: Captcha refused
- **WHEN** the reCAPTCHA check fails for a correction
- **THEN** "Captcha check failed. Please try again." is shown, the line shows "Not sent" and editing it again shows the draft

### Requirement: No captcha key, no send
When the site has no reCAPTCHA site key configured, sending a correction SHALL make no request and SHALL show "Corrections cannot be sent right now. Please try again later.", marking the line "Not sent" and keeping the draft for that line.

#### Scenario: Site without a key
- **WHEN** a signed-in user sends a correction on a build without a reCAPTCHA site key
- **THEN** nothing is sent, that message is shown, the line shows "Not sent" and the draft is kept

### Requirement: Pending review is kept
For a signed-in user, every line of a battle that has a correction of theirs still waiting for review SHALL show the corrected text they sent, under the current text, with "Pending review", in the battle page transcript and in watch mode (synced and plain view). Both SHALL be there after a reload and after moving between the battle page and watch mode, and both SHALL be gone once the correction is approved, rejected or withdrawn. A waiting correction SHALL be matched to its line by the line's uid when the correction has one, else by the line number. A signed-out visitor SHALL see no "Pending review" label or suggested text, and another user's corrections SHALL never show on a line.

#### Scenario: Reloading the page
- **WHEN** a user sends a correction for the line at 1:05, it is accepted, and they reload the battle page
- **THEN** the line at 1:05 shows its current text and, under it, the text they sent with "Pending review"

#### Scenario: Opening watch mode
- **WHEN** a user who has a correction waiting for the line at 1:05 opens watch mode for that battle
- **THEN** the line at 1:05 shows the text they sent with "Pending review" in synced view and in plain view

#### Scenario: Correction reviewed
- **WHEN** an admin approves or rejects that correction and the user loads the battle again
- **THEN** the line no longer shows the sent text or "Pending review"

#### Scenario: Signed out
- **WHEN** a signed-out visitor opens a battle
- **THEN** no line shows "Pending review" and no corrections are requested

### Requirement: Sending and cancelling from the keyboard
While a line is being edited, Enter SHALL do what the submit button does and Escape SHALL cancel. Cancelling SHALL discard the text typed since the line was opened, show the line as it was and put keyboard focus back on that line.

#### Scenario: Enter sends
- **WHEN** a signed-in user changes a line and presses Enter
- **THEN** the correction is sent

#### Scenario: Escape cancels
- **WHEN** a visitor changes a line and presses Escape
- **THEN** nothing is sent, the line shows its current text and has keyboard focus

### Requirement: Unsent text survives moving to another line
When a visitor starts editing another line, or changes the lyrics view, without sending or cancelling, the text they typed SHALL be kept for the rest of the visit and SHALL be in the field when they edit that line again.

#### Scenario: Moving on and coming back
- **WHEN** a visitor changes the line at 1:05, edits the line at 1:09, then activates "Suggest correction" on the line at 1:05 again
- **THEN** the field holds the text they typed for the line at 1:05

### Requirement: Editing holds the lyrics still
In synced view, while a line is being edited the lyrics SHALL NOT scroll to follow the video, and the edited line SHALL keep its text size as the video plays on. Following SHALL resume after sending or cancelling.

#### Scenario: Video playing while editing
- **WHEN** a visitor edits a line while the video plays through the next five lines
- **THEN** the lyrics do not scroll to the playing line and the edited line keeps its size

### Requirement: Updating a waiting correction
On a line that shows the user's "Pending review", the pencil SHALL open the same in-place editor holding the text they sent, with "Update correction" as its submit button, disabled while the text is the one already waiting. Updating SHALL show the new text with "Pending review" at once and save it in the background, also when the correction is still being sent. When saving fails, the reason SHALL be shown as a message, the line SHALL show the text still waiting, and the typed text SHALL be in the field when that line is edited again.

#### Scenario: Fixing a typo
- **WHEN** a user edits their pending correction and presses "Update correction" or Enter
- **THEN** the line shows the new text with "Pending review" before the server answers, and still does after a reload

#### Scenario: Update fails
- **WHEN** saving the new text fails
- **THEN** a message gives the reason, the line shows the earlier text with "Pending review", and editing it again shows the new text

#### Scenario: Reviewed in the meantime
- **WHEN** a user updates or withdraws a correction an admin has just reviewed
- **THEN** they are told it was already reviewed and the line no longer shows "Pending review"

### Requirement: Withdrawing a waiting correction
The editor of a pending correction SHALL offer "Withdraw". It SHALL close the editor, show the line without the correction at once, and withdraw it in the background. The user SHALL then be able to suggest a new correction for that line. When withdrawing fails, the reason SHALL be shown as a message and the line SHALL show the correction with "Pending review" again.

#### Scenario: Withdrawing from the lyrics
- **WHEN** a user opens their pending correction and presses "Withdraw"
- **THEN** the line shows only its current text, the correction is Withdrawn in their feedback history and the pencil reads "Suggest correction" again

#### Scenario: Withdrawing fails
- **WHEN** the connection fails while withdrawing
- **THEN** a message says so and the line shows the correction with "Pending review" again
