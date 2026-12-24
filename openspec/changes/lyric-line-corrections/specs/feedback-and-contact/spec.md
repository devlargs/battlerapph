# Spec Delta

## MODIFIED Requirements

### Requirement: Submission service
Contact messages and feedback SHALL be submitted through a POST service that answers `{ success: true }` on success. The service SHALL validate the request body and apply the rate limits before it verifies the reCAPTCHA token, so a malformed or over-limit request never costs a reCAPTCHA check. For contact messages it SHALL then verify the reCAPTCHA token (score at least 0.3 when scored), failing with "Captcha check failed. Please try again.". Feedback SHALL NOT need a reCAPTCHA token: a signed-in session and the feedback limits are its gate. The caller's IP address SHALL be taken from a header the hosting gateway sets, so a client-supplied `x-forwarded-for` cannot change which limit applies.

#### Scenario: Failed captcha
- **WHEN** a contact message has an invalid reCAPTCHA token
- **THEN** the response is 400 "Captcha check failed. Please try again."

#### Scenario: Feedback without a captcha token
- **WHEN** a signed-in user sends valid feedback with no reCAPTCHA token
- **THEN** the response is `{ success: true }` and the feedback is stored as pending

#### Scenario: Over the limit skips the captcha check
- **WHEN** a submission arrives from a caller that has already reached its hourly limit
- **THEN** the response is 429 "Too many messages. Please try again later." and reCAPTCHA is not called

#### Scenario: Spoofed forwarding header
- **WHEN** an IP that sent 5 contact messages in the last hour sends another with a made-up `x-forwarded-for` header
- **THEN** the response is still 429

### Requirement: Reviewing feedback
Admins SHALL see feedback filtered by status (Pending by default, Approved, Rejected or All) and be able to reject it or view it. For battle, emcee, league and location feedback the view SHALL show the change as a difference, and approving SHALL apply it to the record and mark the feedback approved. For a line correction the view SHALL show the battle, the line's timestamp, and the line's current text against the suggested text as a difference, and approving SHALL apply it as described in "Approving a line correction".

#### Scenario: Approving emcee feedback
- **WHEN** an admin approves feedback suggesting a new emcee bio
- **THEN** the emcee's bio becomes the suggested text and the feedback is approved

#### Scenario: Viewing a line correction
- **WHEN** an admin opens a pending line correction
- **THEN** the current line and the suggested line are shown side by side with the difference highlighted

## ADDED Requirements

### Requirement: Line correction feedback
A line correction SHALL be feedback with page `verse`, the battle's id as page id, no field, and as content a JSON object with `lineId` (number), `lineUid` (string or null), `original` and `suggested`. The service SHALL refuse it with 400 when the content is not that shape, when `suggested` is empty or longer than 1,000 characters, or when it equals `original` once surrounding spaces are trimmed.

#### Scenario: Unchanged suggestion
- **WHEN** a line correction's `suggested` equals its `original`
- **THEN** the response is 400 and nothing is stored

#### Scenario: Malformed content
- **WHEN** verse feedback content is not JSON with `lineId`, `original` and `suggested`
- **THEN** the response is 400 and nothing is stored

### Requirement: Line correction matches the stored line
The service SHALL refuse a line correction with 409 "This line was updated since you opened it. Reload the page to see the new version." when the battle has no line with that uid (or that id, when the uid is null), or when that line's stored text is not `original`.

#### Scenario: Line changed since the page loaded
- **WHEN** a correction's `original` no longer matches the stored text of its line
- **THEN** the response is 409 with that message and nothing is stored

### Requirement: One pending correction per line per user
The service SHALL refuse with 409 "You already sent a correction for this line. It is waiting for review." when the same user already has a pending line correction for the same battle and line.

#### Scenario: Second correction of the same line
- **WHEN** a user with a pending correction of a line sends another for that line
- **THEN** the response is 409 with that message

### Requirement: Approving a line correction
Approving a line correction SHALL, in one step, replace that line's text with the suggestion, remove that line's rhyme tags, count as a verse save (the battle's verse revision goes up by one), and mark the feedback approved. It SHALL be refused, changing nothing, when the line no longer exists or its text is no longer `original`, when the feedback is not pending, or when the caller is not an admin.

#### Scenario: Approving
- **WHEN** an admin approves a pending correction of a line that still reads `original`
- **THEN** the line reads the suggestion on the site, its rhyme tags are gone and the feedback is approved

#### Scenario: Line changed before approval
- **WHEN** an admin approves a correction after the line was edited
- **THEN** the approval is refused, the line and the feedback are unchanged, and the admin is told the line has changed

#### Scenario: Non-admin
- **WHEN** a user with role `user` tries to approve a line correction
- **THEN** it is refused and nothing changes
