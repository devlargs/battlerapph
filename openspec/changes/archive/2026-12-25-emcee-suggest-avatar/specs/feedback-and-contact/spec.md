## ADDED Requirements

### Requirement: Avatar feedback

Emcee feedback MAY name the field `image` (the avatar). It SHALL carry either a picture (webp, jpeg or png, recognised from its bytes, at most 2 MiB) or a `https://` link of at most 2000 characters. No other feedback SHALL carry a picture. A picture SHALL be stored only after the feedback limits and reCAPTCHA pass.

#### Scenario: Not a picture

- **WHEN** a user sends avatar feedback whose picture is not a webp, jpeg or png file
- **THEN** the response is 400 and nothing is stored

#### Scenario: Picture on another field

- **WHEN** a user sends bio feedback with a picture
- **THEN** the response is 400 and nothing is stored

### Requirement: Reviewing avatar feedback

Admins SHALL see an avatar suggestion as the emcee's current picture next to the suggested one. Approving SHALL store the suggested picture as the emcee's picture and mark the feedback approved. When a linked picture cannot be downloaded, nothing SHALL change and the admin SHALL be able to approve with a saved copy of it.

#### Scenario: Approving an uploaded picture

- **WHEN** an admin approves an avatar suggestion sent as a picture
- **THEN** that picture becomes the emcee's picture on the site and the feedback is approved

#### Scenario: The linked site blocks the download

- **WHEN** an admin approves a linked picture whose site blocks the download
- **THEN** the emcee's picture and the feedback are unchanged and the review offers to upload a saved copy

### Requirement: Avatar suggestions in the own history

An avatar suggestion in the sender's feedback history SHALL show the suggested picture instead of its address.

#### Scenario: Own avatar suggestion

- **WHEN** a user who suggested an avatar opens their feedback history
- **THEN** that item shows the picture they sent
