# feedback-and-contact Delta

## ADDED Requirements

### Requirement: Suggestion forms confirm at once
The website's suggestion forms (emcee edits, lineup corrections and facts corrections) SHALL show their "sent for review" confirmation as soon as a signed-in user sends a suggestion that passes the form's own checks, and SHALL send it in the background without a loading indicator. The user SHALL be able to close the form or write another suggestion without waiting.

#### Scenario: Confirmation before the answer
- **WHEN** a signed-in user sends a valid suggestion
- **THEN** the form shows that it was sent for review before the server answers

#### Scenario: Suggestion the form refuses
- **WHEN** a user tries to send a suggestion that is empty or too long
- **THEN** no confirmation is shown and nothing is sent

### Requirement: Failed suggestions are given back
When a suggestion sent in the background fails, the user SHALL be told the reason and SHALL get back everything they sent, including a picture. While the form still shows the confirmation, or is open with nothing written in it, it SHALL return to the suggestion with the reason.

#### Scenario: Failure while the confirmation shows
- **WHEN** the server refuses a suggestion for being over the hourly limit while the confirmation is still open
- **THEN** the form shows the suggestion again with "Too many messages. Please try again later."

### Requirement: Failed suggestions wait for the form
When a suggestion fails after its form was closed, or while the user is already writing another one, the reason SHALL be shown as a message, what they are writing SHALL be left alone, and the failed suggestion and its reason SHALL be in that form the next time it is opened during the visit.

#### Scenario: Failure after closing
- **WHEN** a user sends a suggestion, closes the form, and the send then fails
- **THEN** a message gives the reason, and opening that form again shows the suggestion and the reason

#### Scenario: Failure while writing another
- **WHEN** a send fails while the user is writing another suggestion in the same form
- **THEN** a message gives the reason and the text being written is unchanged
