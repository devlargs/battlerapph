## ADDED Requirements

### Requirement: Suggested pictures are private

Pictures sent with feedback SHALL be stored in a private `suggestions` bucket that accepts webp, jpeg and png files up to 2 MiB. Only the submission service SHALL add files. A file SHALL be readable only by admins and by the author of the feedback that names it, and deletable only by superadmins.

#### Scenario: Someone else's suggestion

- **WHEN** a signed-in user asks for a picture another user suggested
- **THEN** it is refused

#### Scenario: Direct upload

- **WHEN** a signed-in user uploads to the suggestions bucket directly
- **THEN** the upload is refused
