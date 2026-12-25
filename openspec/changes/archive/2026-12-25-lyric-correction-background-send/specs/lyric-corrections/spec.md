## MODIFIED Requirements

### Requirement: Sending a correction
"Submit correction" SHALL be disabled while the suggestion is empty or matches the current line once surrounding spaces are trimmed. A suggestion SHALL be at most 1,000 characters. Pressing "Submit correction" SHALL close the form at once and send the correction in the background, so the visitor can open another line without waiting. While a line's correction is being sent, the line SHALL show a loading indicator in place of its "Suggest correction" control, also when the pointer or focus is on another line, and the control SHALL not be offered for that line. After a successful send the loading indicator SHALL go away and the line SHALL show "Pending review" to that user for the rest of the visit. "Pending review" SHALL NOT show before the send has succeeded.

#### Scenario: Unchanged suggestion
- **WHEN** the suggestion equals the current line
- **THEN** "Submit correction" is disabled

#### Scenario: Form closes at once
- **WHEN** a signed-in user presses "Submit correction" on a changed line
- **THEN** the form closes before the server answers, the line shows a loading indicator in place of its pencil and does not show "Pending review"

#### Scenario: Successful send
- **WHEN** the server accepts that correction
- **THEN** the loading indicator goes away and the line shows "Pending review"

#### Scenario: Correcting the next line while one is being sent
- **WHEN** a user submits a correction for the line at 1:05 and, before the server answers, opens "Suggest correction" on the line at 1:09
- **THEN** the form opens for the line at 1:09 while the line at 1:05 keeps its loading indicator

### Requirement: Failed sends keep the draft
When sending fails, the reason SHALL be shown as a message, the line SHALL show "Not sent" in place of the loading indicator, and the draft SHALL be kept for the rest of the visit: opening the form for that line again SHALL show the draft and the reason. Too many messages: "Too many messages. Please try again later.". Line changed: "This line was updated since you opened it. Reload the page to see the new version.". Anything else: "Could not send your correction. Check your connection and try again.". When the user already has a correction waiting for that line, the message SHALL be "You already sent a correction for this line. It is waiting for review." and the line SHALL show "Pending review" instead of "Not sent". Sending the kept draft again and succeeding SHALL replace "Not sent" with "Pending review".

#### Scenario: Over the hourly limit
- **WHEN** a user who sent 10 feedback items in the last hour sends a correction
- **THEN** "Too many messages. Please try again later." is shown and the line shows "Not sent"

#### Scenario: Line already corrected
- **WHEN** an admin changed the line after the visitor opened the page, and the visitor sends a correction
- **THEN** the "This line was updated" message is shown and the line shows "Not sent"

#### Scenario: Reopening a failed correction
- **WHEN** a correction failed to send and the user opens "Suggest correction" on that line again
- **THEN** the form holds the draft they sent and shows the reason

#### Scenario: Already pending
- **WHEN** a user sends a correction for a line they already have a correction waiting on
- **THEN** the "You already sent a correction" message is shown and the line shows "Pending review"

### Requirement: Captcha failure keeps the draft
When the reCAPTCHA check refuses a correction, "Captcha check failed. Please try again." SHALL be shown, the line SHALL show "Not sent", and the draft SHALL be kept for that line.

#### Scenario: Captcha refused
- **WHEN** the reCAPTCHA check fails for a correction
- **THEN** "Captcha check failed. Please try again." is shown, the line shows "Not sent" and reopening the form shows the draft

### Requirement: No captcha key, no send
When the site has no reCAPTCHA site key configured, sending a correction SHALL make no request and SHALL show "Corrections cannot be sent right now. Please try again later.", marking the line "Not sent" and keeping the draft for that line.

#### Scenario: Site without a key
- **WHEN** a signed-in user sends a correction on a build without a reCAPTCHA site key
- **THEN** nothing is sent, that message is shown, the line shows "Not sent" and the draft is kept
