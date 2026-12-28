# lyric-corrections Delta

## ADDED Requirements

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

## MODIFIED Requirements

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
