# lyric-corrections Delta

## MODIFIED Requirements

### Requirement: Sending a correction
"Submit correction" SHALL be disabled while the suggestion is empty or matches the current line once surrounding spaces are trimmed. A suggestion SHALL be at most 1,000 characters. Pressing "Submit correction" or Enter SHALL return the line to normal at once and send the correction in the background, so the visitor can edit another line without waiting. From that moment the line SHALL show the sent text with "Pending review" to that user, without waiting for the server, and SHALL NOT offer "Suggest correction". No loading indicator SHALL be shown for the send.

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
