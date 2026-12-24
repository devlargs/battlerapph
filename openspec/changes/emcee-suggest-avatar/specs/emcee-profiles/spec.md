## ADDED Requirements

### Requirement: Suggesting an avatar

"Suggest an edit" SHALL offer the avatar as a detail. A person SHALL be able to add the picture by browsing for a file, by pasting a copied picture (with the keyboard or a button) or by pasting a picture link, and SHALL see it next to the current picture before sending. Adding a picture one way SHALL replace one added another way, and the added picture SHALL be removable.

#### Scenario: Browsing for a picture

- **WHEN** a signed-in fan picks Avatar, browses for a photo and sends it
- **THEN** a pending emcee feedback item for the avatar is stored with that picture

#### Scenario: Pasting a copied picture

- **WHEN** a fan copies a picture and presses Ctrl+V or ⌘V while Avatar is open
- **THEN** that picture is shown as the suggestion

#### Scenario: Pasting a link

- **WHEN** a fan pastes a `https://` link to a picture
- **THEN** the picture is shown as the suggestion and the link can be sent

### Requirement: Avatar suggestion checks

An avatar suggestion SHALL be refused before sending when no picture was added, when the file is not a picture the browser can open, when it is still larger than 2 MiB after shrinking, or when a link does not start with `https://`, is longer than 2000 characters, does not open a picture, or is the current picture. Each refusal other than a missing or unchanged picture SHALL say what to do instead.

#### Scenario: Link to a page

- **WHEN** a fan pastes a link that does not open a picture
- **THEN** the form says so, suggests pasting or browsing for the picture itself, and sends nothing

#### Scenario: Nothing on the clipboard

- **WHEN** a fan presses the paste button with no picture copied
- **THEN** the form says there is no picture to paste

## MODIFIED Requirements

### Requirement: Suggesting an edit

The emcee profile SHALL offer "Suggest an edit", a form to pick one detail (avatar, alias, first name, last name, short description, bio or a social link), see its current value and give a new one. Sending SHALL need a signed-in account and a passing reCAPTCHA check, and SHALL store a pending emcee feedback item for that detail.

#### Scenario: Suggesting a bio

- **WHEN** a signed-in fan picks Bio, writes a new bio and sends it
- **THEN** a pending emcee feedback item for the bio is stored and the form says it was sent for review, with a link to the settings page
