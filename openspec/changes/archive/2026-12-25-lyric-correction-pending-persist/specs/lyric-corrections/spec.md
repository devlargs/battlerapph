## MODIFIED Requirements

### Requirement: Sending a correction
"Submit correction" SHALL be disabled while the suggestion is empty or matches the current line once surrounding spaces are trimmed. A suggestion SHALL be at most 1,000 characters. Pressing "Submit correction" SHALL close the form at once and send the correction in the background, so the visitor can open another line without waiting. While a line's correction is being sent, the line SHALL show a loading indicator in place of its "Suggest correction" control, also when the pointer or focus is on another line, and the control SHALL not be offered for that line. After a successful send the loading indicator SHALL go away and the line SHALL show "Pending review" to that user. "Pending review" SHALL NOT show before the send has succeeded.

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

## ADDED Requirements

### Requirement: Pending review is kept
For a signed-in user, every line of a battle that has a correction of theirs still waiting for review SHALL show "Pending review" in the battle page transcript and in watch mode (synced and plain view). The label SHALL be there after a reload and after moving between the battle page and watch mode, and SHALL be gone once the correction is approved, rejected or withdrawn. A waiting correction SHALL be matched to its line by the line's uid when the correction has one, else by the line number. A signed-out visitor SHALL see no "Pending review" label, and another user's corrections SHALL never mark a line.

#### Scenario: Reloading the page
- **WHEN** a user sends a correction for the line at 1:05, it is accepted, and they reload the battle page
- **THEN** the line at 1:05 shows "Pending review"

#### Scenario: Opening watch mode
- **WHEN** a user who has a correction waiting for the line at 1:05 opens watch mode for that battle
- **THEN** the line at 1:05 shows "Pending review" in synced view and in plain view

#### Scenario: Correction reviewed
- **WHEN** an admin approves or rejects that correction and the user loads the battle again
- **THEN** the line no longer shows "Pending review"

#### Scenario: Signed out
- **WHEN** a signed-out visitor opens a battle
- **THEN** no line shows "Pending review" and no corrections are requested
