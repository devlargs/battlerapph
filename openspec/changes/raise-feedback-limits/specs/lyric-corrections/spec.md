# Spec Delta

## MODIFIED Requirements

### Requirement: Failed sends keep the draft
When sending fails, the reason SHALL be shown as a message, the line SHALL show "Not sent" in place of the loading indicator, and the draft SHALL be kept for the rest of the visit: opening the form for that line again SHALL show the draft and the reason. Too many messages: "Too many messages. Please try again later.". Line changed: "This line was updated since you opened it. Reload the page to see the new version.". Anything else: "Could not send your correction. Check your connection and try again.". When the user already has a correction waiting for that line, the message SHALL be "You already sent a correction for this line. It is waiting for review." and the line SHALL show "Pending review" instead of "Not sent". Sending the kept draft again and succeeding SHALL replace "Not sent" with "Pending review".

#### Scenario: Over the hourly limit
- **WHEN** a user who sent 100 feedback items in the last hour sends a correction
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
