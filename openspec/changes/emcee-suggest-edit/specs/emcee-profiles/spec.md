## ADDED Requirements

### Requirement: Suggesting an edit

The emcee profile SHALL offer "Suggest an edit", a form to pick one detail (alias, first name, last name, short description, bio or a social link), see its current value and write a new one. Sending SHALL need a signed-in account and a passing reCAPTCHA check, and SHALL store a pending emcee feedback item for that detail.

#### Scenario: Suggesting a bio

- **WHEN** a signed-in fan picks Bio, writes a new bio and sends it
- **THEN** a pending emcee feedback item for the bio is stored and the form says it was sent for review, with a link to the settings page


### Requirement: Signed-out emcee suggestions

Signed-out visitors SHALL be able to open the form and write a suggestion; the send button SHALL open sign-in and keep the draft.

#### Scenario: Signed out

- **WHEN** a signed-out visitor writes a suggestion and presses the send button
- **THEN** sign-in opens and the suggestion is still there afterwards

### Requirement: Emcee suggestion checks

A suggestion SHALL be refused before sending when it is empty, unchanged from the current value, longer than the detail allows (100 characters for alias and names, 1000 for the short description, 10000 for the bio, 500 for links), or, for a social link, not a web address starting with `http://` or `https://`. Hometown SHALL NOT be offered.

#### Scenario: Not a link

- **WHEN** a fan suggests `instagram dot com slash emcee` for Instagram
- **THEN** the form asks for a web address and nothing is sent

#### Scenario: Unchanged

- **WHEN** the suggestion equals the current value
- **THEN** the send button stays disabled
