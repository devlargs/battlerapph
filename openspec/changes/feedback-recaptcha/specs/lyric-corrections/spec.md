# Spec Delta

## MODIFIED Requirements

### Requirement: Failed sends keep the draft
When sending fails, the form SHALL stay open with the draft and show a message that matches the reason. Too many messages: "Too many messages. Please try again later.". Line changed: "This line was updated since you opened it. Reload the page to see the new version.". Already pending: "You already sent a correction for this line. It is waiting for review.". Captcha refused: "Captcha check failed. Please try again.". Anything else: "Could not send your correction. Check your connection and try again.".

#### Scenario: Over the hourly limit
- **WHEN** a user who sent 10 feedback items in the last hour sends a correction
- **THEN** the form stays open with "Too many messages. Please try again later."

#### Scenario: Line already corrected
- **WHEN** an admin changed the line after the visitor opened the page, and the visitor sends a correction
- **THEN** the form stays open with the "This line was updated" message

#### Scenario: Captcha refused
- **WHEN** the reCAPTCHA check fails for a correction
- **THEN** the form stays open with "Captcha check failed. Please try again."

## ADDED Requirements

### Requirement: No captcha key, no send
When the site has no reCAPTCHA site key configured, sending a correction SHALL make no request and SHALL show "Corrections cannot be sent right now. Please try again later.", keeping the draft.

#### Scenario: Site without a key
- **WHEN** a signed-in user sends a correction on a build without a reCAPTCHA site key
- **THEN** nothing is sent and the form shows that message with the draft kept
