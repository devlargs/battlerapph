# lyric-corrections Specification

## Purpose

Lets listeners suggest a fix to a single lyric line from a battle transcript on the website, so admins can review it and apply it to the archive.

## Requirements

### Requirement: Correction control on every line
In watch mode and in the battle page transcript, every lyric line SHALL offer a "Suggest correction" control. The control SHALL appear on the line under the pointer, on the line holding keyboard focus, and on the line the visitor last tapped or selected; it SHALL be reachable from the keyboard by tabbing from a line's timestamp link (battle page) or line button (watch mode). It SHALL open a form that shows the line's timestamp and current text, and a field for the fix that starts out holding the current text.

#### Scenario: Opening the form in watch mode
- **WHEN** a visitor activates "Suggest correction" on the line at 1:05 in watch mode
- **THEN** a form opens showing "at 1:05", the current line and an editable copy of it

#### Scenario: Opening the form on the battle page
- **WHEN** a visitor activates "Suggest correction" on a line of the battle page transcript
- **THEN** the same form opens for that line, without seeking the video

#### Scenario: Suggesting a correction from the keyboard
- **WHEN** a keyboard user tabs to the timestamp of the line at 1:05 on the battle page and presses Tab again
- **THEN** focus lands on "Suggest correction" for the line at 1:05, and Enter opens its form

#### Scenario: Suggesting a correction on a touch screen
- **WHEN** a visitor on a phone taps the line at 1:05
- **THEN** "Suggest correction" shows on that line and can be tapped

### Requirement: Signed-out visitors can draft but not send
A signed-out visitor SHALL be able to open the form and edit the suggestion. The submit button SHALL read "Sign in to submit" and open the sign-in dialog instead of sending. The draft SHALL stay in the form while they sign in, and once they are signed in the button SHALL read "Submit correction".

#### Scenario: Signed-out submit
- **WHEN** a signed-out visitor edits a line and presses "Sign in to submit"
- **THEN** the sign-in dialog opens, nothing is sent and the draft is still in the form

#### Scenario: Signing in from the form
- **WHEN** that visitor signs in and returns to the form
- **THEN** the button reads "Submit correction" and their draft is unchanged

### Requirement: Sending a correction
"Submit correction" SHALL be disabled while the suggestion is empty or matches the current line once surrounding spaces are trimmed. A suggestion SHALL be at most 1,000 characters. After a successful send the form SHALL close, a "Sent for review" message SHALL be shown, and the line SHALL show "Pending review" to that user for the rest of the visit.

#### Scenario: Unchanged suggestion
- **WHEN** the suggestion equals the current line
- **THEN** "Submit correction" is disabled

#### Scenario: Successful send
- **WHEN** a signed-in user sends a changed line
- **THEN** the form closes, "Sent for review" is shown and the line shows "Pending review"

### Requirement: Failed sends keep the draft
When sending fails, the form SHALL stay open with the draft and show a message that matches the reason. Too many messages: "Too many messages. Please try again later.". Line changed: "This line was updated since you opened it. Reload the page to see the new version.". Already pending: "You already sent a correction for this line. It is waiting for review.". Anything else: "Could not send your correction. Check your connection and try again.".

#### Scenario: Over the hourly limit
- **WHEN** a user who sent 10 feedback items in the last hour sends a correction
- **THEN** the form stays open with "Too many messages. Please try again later."

#### Scenario: Line already corrected
- **WHEN** an admin changed the line after the visitor opened the page, and the visitor sends a correction
- **THEN** the form stays open with the "This line was updated" message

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
