## MODIFIED Requirements

### Requirement: Suggesting an edit

The emcee profile SHALL offer "Suggest a correction" in its header, a form to pick one detail (avatar, alias, first name, last name, short description, bio or a social link), see its current value and give a new one. Sending SHALL need a signed-in account and a passing reCAPTCHA check, and SHALL store a pending emcee feedback item for that detail.

#### Scenario: Suggesting a bio

- **WHEN** a signed-in fan picks Bio, writes a new bio and sends it
- **THEN** a pending emcee feedback item for the bio is stored and the form says it was sent for review, with a link to the settings page

### Requirement: Suggesting an avatar

"Suggest a correction" in the emcee profile's header SHALL offer the avatar as a detail. A person SHALL be able to add the picture by browsing for a file, by pasting a copied picture (with the keyboard or a button) or by pasting a picture link, and SHALL see it next to the current picture before sending. Adding a picture one way SHALL replace one added another way, and the added picture SHALL be removable.

#### Scenario: Browsing for a picture

- **WHEN** a signed-in fan picks Avatar, browses for a photo and sends it
- **THEN** a pending emcee feedback item for the avatar is stored with that picture

#### Scenario: Pasting a copied picture

- **WHEN** a fan copies a picture and presses Ctrl+V or ⌘V while Avatar is open
- **THEN** that picture is shown as the suggestion

#### Scenario: Pasting a link

- **WHEN** a fan pastes a `https://` link to a picture
- **THEN** the picture is shown as the suggestion and the link can be sent
