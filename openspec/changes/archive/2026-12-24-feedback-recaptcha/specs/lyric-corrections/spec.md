# Spec Delta

## ADDED Requirements

### Requirement: Captcha failure keeps the draft
When the reCAPTCHA check refuses a correction, the form SHALL stay open with the draft and show "Captcha check failed. Please try again.".

#### Scenario: Captcha refused
- **WHEN** the reCAPTCHA check fails for a correction
- **THEN** the form stays open with "Captcha check failed. Please try again."

### Requirement: No captcha key, no send
When the site has no reCAPTCHA site key configured, sending a correction SHALL make no request and SHALL show "Corrections cannot be sent right now. Please try again later.", keeping the draft.

#### Scenario: Site without a key
- **WHEN** a signed-in user sends a correction on a build without a reCAPTCHA site key
- **THEN** nothing is sent and the form shows that message with the draft kept
