# image-storage Specification

## Purpose
Defines where pictures for content and users are stored, who may upload them, and the limits on uploads.

## Requirements

### Requirement: Content image bucket
Content pictures SHALL be stored in a public `images` bucket that accepts webp, jpeg, png, gif and avif files up to 10 MiB. Only admins and superadmins SHALL be able to upload, replace or delete files there.

#### Scenario: Plain user uploads a content image
- **WHEN** a signed-in user with role `user` uploads to the images bucket
- **THEN** the upload is refused

#### Scenario: Admin uploads a content image
- **WHEN** an admin uploads a png to the images bucket
- **THEN** the file is stored and reachable at its public URL

### Requirement: Stored image addresses
Each content record's picture SHALL be stored as a full URL, and clients SHALL display whatever URL is stored, including older external URLs.

#### Scenario: Record with a legacy image URL
- **WHEN** a record's image is an external URL from before the move to the new storage
- **THEN** that URL is shown as the record's picture

### Requirement: Suggested pictures are private

Pictures sent with feedback SHALL be stored in a private `suggestions` bucket that accepts webp, jpeg and png files up to 2 MiB. Only the submission service SHALL add files. A file SHALL be readable only by admins and by the author of the feedback that names it, and deletable only by superadmins.

#### Scenario: Someone else's suggestion

- **WHEN** a signed-in user asks for a picture another user suggested
- **THEN** it is refused

#### Scenario: Direct upload

- **WHEN** a signed-in user uploads to the suggestions bucket directly
- **THEN** the upload is refused
