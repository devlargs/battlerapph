# feedback-and-contact Specification

## Purpose
Defines how contact messages and content feedback reach the team, and how admins review them.

## Requirements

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

### Requirement: Contact messages
Anyone SHALL be able to send a contact message with first name and last name (each up to 100 characters), a valid email (up to 320) and a message (up to 5000). Five or more messages from one IP address within an hour SHALL be refused with "Too many messages. Please try again later."

#### Scenario: Sixth message in an hour
- **WHEN** an IP that sent 5 messages in the last hour sends another
- **THEN** the response is 429 "Too many messages. Please try again later."

#### Scenario: Bad email
- **WHEN** a contact message has an email without a domain
- **THEN** the message is refused

### Requirement: Content feedback
Signed-in users SHALL be able to send feedback (up to 10000 characters) about an emcee, battle, verse, league or location. Emcee, league and location feedback SHALL name a field of that page; battle and verse feedback SHALL NOT. Ten feedback items from one user, or thirty from one IP address, within an hour SHALL make the next one be refused with 429 "Too many messages. Please try again later." The database SHALL enforce the same limits on insert, so concurrent requests cannot exceed them.

#### Scenario: Signed-out feedback
- **WHEN** a caller without a session sends feedback
- **THEN** the response is 401 "Sign in to send feedback."

#### Scenario: Eleventh feedback in an hour
- **WHEN** a user who sent 10 feedback items in the last hour sends another
- **THEN** the response is 429 "Too many messages. Please try again later."

### Requirement: Reviewing feedback
Admins SHALL see feedback filtered by status (Pending by default, Approved, Rejected or All) and be able to reject it or view it. For battle, emcee, league and location feedback the view SHALL show the change as a difference, and approving SHALL apply it to the record and mark the feedback approved.

#### Scenario: Approving emcee feedback
- **WHEN** an admin approves feedback suggesting a new emcee bio
- **THEN** the emcee's bio becomes the suggested text and the feedback is approved

### Requirement: Contact inbox
Admins SHALL see contact messages filtered Active (default), Archived or All, view a message, and archive it; deleting a message SHALL work only for superadmins.

#### Scenario: Archiving
- **WHEN** an admin archives an active message
- **THEN** it moves to Archived

### Requirement: Previous editors credit
For a page, the API SHALL return up to 3 people who approved earlier feedback on it (skipping the newest approval, looking at up to 50 earlier ones), most recent first, with only their id and username. Only people whose current role is admin or superadmin SHALL be listed.

#### Scenario: Approver is still an admin
- **WHEN** an admin approved an earlier feedback on a page
- **THEN** that admin is listed among the page's previous editors

#### Scenario: Approver is no longer an admin
- **WHEN** the person who approved an earlier feedback now has role `user`
- **THEN** they are not listed among the page's previous editors
