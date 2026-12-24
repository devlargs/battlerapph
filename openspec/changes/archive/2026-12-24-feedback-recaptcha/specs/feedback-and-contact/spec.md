# Spec Delta

## MODIFIED Requirements

### Requirement: Submission service
Contact messages and feedback SHALL be submitted through a POST service that answers `{ success: true }` on success. It SHALL validate the body and apply the rate limits before any reCAPTCHA check. Both SHALL then need a valid reCAPTCHA token (score at least 0.3 when scored), failing with 400 "Captcha check failed. Please try again.". The caller's IP SHALL come from a header the hosting gateway sets, so a client-supplied `x-forwarded-for` cannot change which limit applies.

#### Scenario: Failed captcha
- **WHEN** a contact message has an invalid reCAPTCHA token
- **THEN** the response is 400 "Captcha check failed. Please try again."

#### Scenario: Feedback with a failed captcha
- **WHEN** a signed-in user sends valid feedback with an invalid reCAPTCHA token
- **THEN** the response is 400 "Captcha check failed. Please try again." and nothing is stored

#### Scenario: Over the limit skips the captcha check
- **WHEN** a submission arrives from a caller that has already reached its hourly limit
- **THEN** the response is 429 "Too many messages. Please try again later." and reCAPTCHA is not called

#### Scenario: Spoofed forwarding header
- **WHEN** an IP that sent 5 contact messages in the last hour sends another with a made-up `x-forwarded-for` header
- **THEN** the response is still 429

## REMOVED Requirements

### Requirement: Feedback needs no reCAPTCHA
**Reason**: The site now has a reCAPTCHA site key, so feedback is checked like contact messages.
**Migration**: Clients send `recaptchaToken` with feedback (see "Submission service").
