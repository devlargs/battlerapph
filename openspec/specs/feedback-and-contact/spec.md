# feedback-and-contact Specification

## Purpose
Defines how contact messages and content feedback reach the team, and how admins review them.

## Requirements

### Requirement: Submission service
Contact messages and feedback SHALL be submitted through a POST service that first verifies a reCAPTCHA token (score at least 0.3 when scored), failing with "Captcha check failed. Please try again.", and answers `{ success: true }` on success.

#### Scenario: Failed captcha
- **WHEN** a submission has an invalid reCAPTCHA token
- **THEN** the response is 400 "Captcha check failed. Please try again."

### Requirement: Contact messages
Anyone SHALL be able to send a contact message with first name and last name (each up to 100 characters), a valid email (up to 320) and a message (up to 5000). Five or more messages from one IP address within an hour SHALL be refused with "Too many messages. Please try again later."

#### Scenario: Sixth message in an hour
- **WHEN** an IP that sent 5 messages in the last hour sends another
- **THEN** the response is 429 "Too many messages. Please try again later."

#### Scenario: Bad email
- **WHEN** a contact message has an email without a domain
- **THEN** the message is refused

### Requirement: Content feedback
Signed-in users SHALL be able to send feedback (up to 10000 characters) about an emcee, battle, verse, league or location. Emcee, league and location feedback SHALL name a field of that page; battle and verse feedback SHALL NOT.

#### Scenario: Signed-out feedback
- **WHEN** a caller without a session sends feedback
- **THEN** the response is 401 "Sign in to send feedback."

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
