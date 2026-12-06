## MODIFIED Requirements

### Requirement: Submission service
Contact messages and feedback SHALL be submitted through a POST service that answers `{ success: true }` on success. The service SHALL validate the request body and apply the rate limits before it verifies the reCAPTCHA token, so a malformed or over-limit request never costs a reCAPTCHA check. It SHALL then verify the reCAPTCHA token (score at least 0.3 when scored), failing with "Captcha check failed. Please try again.". The caller's IP address SHALL be taken from a header the hosting gateway sets, so a client-supplied `x-forwarded-for` cannot change which limit applies.

#### Scenario: Failed captcha
- **WHEN** a submission has an invalid reCAPTCHA token
- **THEN** the response is 400 "Captcha check failed. Please try again."

#### Scenario: Over the limit skips the captcha check
- **WHEN** a submission arrives from a caller that has already reached its hourly limit
- **THEN** the response is 429 "Too many messages. Please try again later." and reCAPTCHA is not called

#### Scenario: Spoofed forwarding header
- **WHEN** an IP that sent 5 contact messages in the last hour sends another with a made-up `x-forwarded-for` header
- **THEN** the response is still 429

### Requirement: Content feedback
Signed-in users SHALL be able to send feedback (up to 10000 characters) about an emcee, battle, verse, league or location. Emcee, league and location feedback SHALL name a field of that page; battle and verse feedback SHALL NOT. Ten feedback items from one user, or thirty from one IP address, within an hour SHALL make the next one be refused with 429 "Too many messages. Please try again later." The database SHALL enforce the same limits on insert, so concurrent requests cannot exceed them.

#### Scenario: Signed-out feedback
- **WHEN** a caller without a session sends feedback
- **THEN** the response is 401 "Sign in to send feedback."

#### Scenario: Eleventh feedback in an hour
- **WHEN** a user who sent 10 feedback items in the last hour sends another
- **THEN** the response is 429 "Too many messages. Please try again later."
